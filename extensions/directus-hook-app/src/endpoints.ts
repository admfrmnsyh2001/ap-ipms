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
