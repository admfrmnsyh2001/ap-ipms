import { defineHook } from '@directus/extensions-sdk';

export const showAppEnvs = defineHook((_, ctx) => {
  const logger = ctx.logger;

  logger.info('app env vars:');
  for (const key of Object.keys(ctx.env)) {
    if (key.startsWith('APP_')) {
      logger.info(`${key}=${ctx.env[key]}`);
    }
  }
});
