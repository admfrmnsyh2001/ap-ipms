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
  captureCpEvents(hooks, ctx);

  // if has central must be local and has biostar
  if (ctx.env.APP_CENTRAL_URL) {
    captureBiostarEvents(hooks, ctx);
    autoSync(hooks, ctx);
  }

  test(hooks, ctx);
});

const test = defineHook(async (hooks, ctx) => {
  // const client = await lookupBiostarClient(ctx);
  // const user = await client.request(getUser('11'));
  // console.log('>>>', user.name);
});
