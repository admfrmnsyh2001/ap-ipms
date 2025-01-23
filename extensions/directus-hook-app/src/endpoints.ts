import { defineEndpoint } from '@directus/extensions-sdk';
import { lookupRepository } from './lib/domain/lookupRepository.js';
import { AdminEventSync } from './features/AdminEventSync.js';
import { CpEventSync } from './features/CpEventSync.js';
import { rb } from './stores/rb.js';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

export default defineEndpoint({
  id: 'ipms',
  handler: (router, ctx) => {
    const logger = ctx.logger;
    const centralUrl = ctx.env.APP_CENTRAL_URL;
    const centralToken = ctx.env.APP_CENTRAL_TOKEN;
    const localId = ctx.env.APP_LOCAL;
    const hasCentral = Boolean(centralUrl);

    router.get('/check', (rCtx, res) => {
      const redirect = rCtx.query.redirect as string;
      if (!redirect) {
        res.send({});
        return;
      }

      res.redirect(redirect);
    });

    // as central

    router.get('/reports/detail', async ({ query }, res) => {
      const startDate = query.start_date;
      const endDate = query.end_date;

      const knex = ctx.database;

      const args = [startDate, endDate];
      const wheres = ['1'];

      if (query.type) {
        args.push(query.type);
        wheres.push('e.type = ?');
      }

      if (query.name) {
        args.push(query.name);
        wheres.push('e.name = ?');
      }

      if (query.organization) {
        args.push(query.organization);
        wheres.push('e.organization = ?');
      }

      if (query.vehicle) {
        args.push(query.vehicle);
        wheres.push('e.vehicle = ?');
      }

      const sql = `
        SELECT 
          DATE(DATETIME(DATETIME(at/1000, 'unixepoch'), '+07:00')) date_at, 
          e.*,
          vehicle.license_plate
        FROM central_cpevent e
        LEFT JOIN vehicle ON e.vehicle = vehicle.id
        WHERE (date_at BETWEEN ? AND ?)
        AND ${wheres.join(' AND ')}
      `;
      const q = knex.raw(sql, args);
      const rows = await q;

      // biome-ignore lint/suspicious/noExplicitAny: <explanation>
      const items = rows.map((row: any) => {
        row.at = new Date(row.at);
        row.bus = row.bus ?? 0;
        row.truck = row.truck ?? 0;
        row.car = row.car ?? 0;
        row.motorcycle = row.motorcycle ?? 0;
        row.other = row.other ?? 0;
        return row;
      });

      res.send({
        items,
      });
    });

    router.get('/reports/summary', async ({ query }, res) => {
      const startDate = query.start_date;
      const endDate = query.end_date;

      const knex = ctx.database;
      const rows = await knex.raw(
        `
        SELECT date_at, type, name, COUNT(id) as count
        FROM (
          SELECT id, 
            DATE(DATETIME(DATETIME(at/1000, 'unixepoch'), '+07:00')) date_at, 
            type, name 
          FROM central_cpevent
          WHERE date_at BETWEEN ? AND ?
        )
        GROUP BY date_at, type, name;
      `,
        [startDate, endDate],
      );

      // biome-ignore lint/suspicious/noExplicitAny: <explanation>
      const items: any[] = [];
      // biome-ignore lint/suspicious/noExplicitAny: <explanation>
      let item: any;
      for (const row of rows) {
        if (item?.date_at !== row.date_at) {
          item = {
            date_at: row.date_at,
            in_NormalChecked: 0,
            in_ExpiredChecked: 0,
            in_TemporaryChecked: 0,
            in_BypassChecked: 0,
            out_NormalChecked: 0,
            out_ExpiredChecked: 0,
            out_TemporaryChecked: 0,
            out_BypassChecked: 0,
          };
          items.push(item);
        }

        item[`${row.type}_${row.name}`] = row.count;
      }

      res.send({
        items,
      });
    });

    router.get('/central/cpevent', async (rCtx, res) => {
      const local = rCtx.query.local as string;
      if (!local) {
        res.status(400).send({ message: 'undefined local' });
        return;
      }

      const repo = await lookupRepository(ctx, 'central_cpevent');
      const [row] = await repo.readByQuery({
        filter: {
          local: { _eq: local },
        },
        sort: ['-index'],
        limit: 1,
      });

      res.send({
        lastId: row?.index ?? 0,
      });
    });

    router.post('/central/cpevent', async (rCtx, res) => {
      const local = rCtx.query.local as string;
      const repo = await lookupRepository(ctx, 'central_cpevent');
      for (const row of rCtx.body) {
        const cpevent = {
          local,
          ...row,
          index: row.id,
        };

        // biome-ignore lint/performance/noDelete: <explanation>
        delete cpevent.id;

        await repo.createOne(cpevent, { emitEvents: false });
      }
      res.send({});
    });

    if (!hasCentral) {
      return;
    }

    // as local

    router.get('/close', async (rCtx, res) => {
      const checkpoint = rCtx.query.checkpoint as string;
      if (!checkpoint) {
        res.status(404).send({ message: 'not found' });
        return;
      }

      const repo = await lookupRepository(ctx, 'checkpoint');
      const row = await repo.readOne(checkpoint);
      if (!row) {
        res.status(404).send({ message: 'not found' });
        return;
      }

      try {
        await rb.close(row.rb_ip);
        res.send({});
      } catch (err) {
        const message = err instanceof Error ? err.message : `${err}`;
        res.status(500).send({ message });
      }
    });

    const adminEventSync = new AdminEventSync(ctx, centralUrl, centralToken);

    router.get('/sync/adminevent', async (_, res) => {
      try {
        logger.info('adminevent syncing...');
        const lastId = await adminEventSync.sync();
        res.send({ lastId });
        logger.info('adminevent synced');
      } catch (err) {
        console.error('adminevent sync halted, err', err);
        const message = err instanceof Error ? err.message : `${err}`;
        res.status(400).send({ message });
      }
    });

    const cpEventSync = new CpEventSync(ctx, centralUrl, centralToken, localId);

    router.get('/sync/cpevent', async (_, res) => {
      try {
        logger.info('cpevent syncing...');
        await cpEventSync.sync();
        res.send({ ok: true });
        logger.info('cpevent synced');
      } catch (err) {
        console.error('cpevent sync halted, err', err);
        const message = err instanceof Error ? err.message : `${err}`;
        res.status(400).send({ message });
      }
    });
  },
});
