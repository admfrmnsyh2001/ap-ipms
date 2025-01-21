import { defineHook } from '@directus/extensions-sdk';

export const autoSync = defineHook(async (hooks, ctx) => {
  const logger = ctx.logger;

  async function syncAdminEvents() {
    try {
      const resp = await fetch('http://localhost:8055/ipms/sync/adminevent');
      if (!resp.ok) {
        const body = await resp.json();
        throw new Error(`resp error: ${body.message}`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : `${err}`;
      logger.error(`sync admin err: ${message}`);
    }
  }

  async function syncCpEvents() {
    try {
      const resp = await fetch('http://localhost:8055/ipms/sync/cpevent');
      if (!resp.ok) {
        const body = await resp.json();
        throw new Error(`resp error: ${body.message}`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : `${err}`;
      logger.error(`sync cp err: ${message}`);
    }
  }

  hooks.schedule('* * * * *', async () => {
    await syncAdminEvents();
    await syncCpEvents();
  });

  await syncAdminEvents();
  await syncCpEvents();
});
