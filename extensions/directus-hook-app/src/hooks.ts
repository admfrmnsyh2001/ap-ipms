import { captureAdminEvents } from './features/captureAdminEvents.js';
import { defineHook } from '@directus/extensions-sdk';
import { captureBiostarEvents } from './features/captureBiostarEvents.js';
import { showAppEnvs } from './features/showAppEnvs.js';
import { captureCpEvents } from './features/captureCpEvents.js';
import { autoSync } from './features/autoSync.js';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

export default defineHook(async (hooks, ctx) => {
  showAppEnvs(hooks, ctx);
  captureAdminEvents(hooks, ctx);
  captureBiostarEvents(hooks, ctx);
  captureCpEvents(hooks, ctx);

  if (ctx.env.APP_CENTRAL_TOKEN) {
    autoSync(hooks, ctx);
  }
});
