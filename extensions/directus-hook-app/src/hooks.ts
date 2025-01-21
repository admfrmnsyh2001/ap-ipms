import { captureAdminEvents } from './features/captureAdminEvents.js';
import { defineHook } from '@directus/extensions-sdk';
import { captureBiostarEvents } from './features/captureBiostarEvents.js';
import { showAppEnvs } from './features/showAppEnvs.js';
import { captureBypassEvents } from './features/captureBypassEvents.js';
import { autoSync } from './features/autoSync.js';

export default defineHook(async (hooks, ctx) => {
  showAppEnvs(hooks, ctx);
  captureAdminEvents(hooks, ctx);
  captureBiostarEvents(hooks, ctx);
  captureBypassEvents(hooks, ctx);
  autoSync(hooks, ctx);
});
