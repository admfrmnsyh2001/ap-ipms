import { captureAdminEvent } from './features/captureAdminevent.js';
import { defineHook } from '@directus/extensions-sdk';

export default defineHook((hooks, ctx) => {
  showAppEnv(hooks, ctx);
  captureAdminEvent(hooks, ctx);
});

const showAppEnv = defineHook((_, ctx) => {
  const logger = ctx.logger;

  logger.info('app env vars:');
  for (const key of Object.keys(ctx.env)) {
    if (key.startsWith('APP_')) {
      logger.info(`${key}=${ctx.env[key]}`);
    }
  }
});
