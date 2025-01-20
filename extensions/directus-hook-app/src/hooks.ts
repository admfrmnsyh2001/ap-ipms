import { captureAdminEvents } from './features/captureAdminEvents.js';
import { defineHook } from '@directus/extensions-sdk';
import { captureBiostarEvents } from './features/captureBiostarEvents.js';
import { showAppEnvs } from './features/showAppEnvs.js';
import { onBypassDetectedCreateBypass } from './features/onBypassDetectedCreateBypass.js';

export default defineHook(async (hooks, ctx) => {
  showAppEnvs(hooks, ctx);
  captureAdminEvents(hooks, ctx);
  captureBiostarEvents(hooks, ctx);
  onBypassDetectedCreateBypass(hooks, ctx);
});
