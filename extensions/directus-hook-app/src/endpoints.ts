import { defineEndpoint } from '@directus/extensions-sdk';
import { lookupRepository } from './lib/domain/lookupRepository.js';
import { AdminEventSync } from './features/AdminEventSync.js';
import { CpEventSync } from './features/CpEventSync.js';

export default defineEndpoint({
  id: 'ipms',
  handler: (router, ctx) => {
    const logger = ctx.logger;
    const centralUrl = ctx.env.APP_CENTRAL_URL;
    const centralToken = ctx.env.APP_CENTRAL_TOKEN;
    const localId = ctx.env.APP_LOCAL;
    const hasCentral = Boolean(centralUrl);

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
        await repo.createOne({
          local,
          checkpoint: row.checkpoint,
          index: row.id,
          cp_type: row.cp_type,
          activity_type: row.activity_type,
          by: row.by,
          approved_by: row.approved_by,
          at: row.at,
          payload: row.payload,
        });
      }
      res.send({});
    });

    if (!hasCentral) {
      return;
    }

    // as local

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
