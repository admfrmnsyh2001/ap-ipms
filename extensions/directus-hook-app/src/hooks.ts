import { captureAdminEvent } from './features/captureAdminevent.js';
import { defineHook } from '@directus/extensions-sdk';
import { lookupBiostarClient } from './stores/biostarClient.js';
import { lookupRepository } from './lib/domain/lookupRepository.js';

export const IDENTIFY_SUCCESS_FINGERPRINT = '4865';
export const IDENTIFY_SUCCESS_FACE = '4867';
export const VERIFY_SUCCESS_CARD = '4102';

export default defineHook(async (hooks, ctx) => {
  showAppEnv(hooks, ctx);
  captureAdminEvent(hooks, ctx);

  const biostarClient = await lookupBiostarClient(ctx);
  biostarClient.subscribe(async (data) => {
    if (!data.Event) {
      return;
    }

    const eventType = data.Event.event_type_id.code;

    if (eventType === VERIFY_SUCCESS_CARD) {
      const userId = data.Event.user_id.user_id;
      const deviceId = data.Event.device_id.id;

      const bypasserRepo = await lookupRepository(ctx, 'bypasser');
      const row = await bypasserRepo.readOne(userId);
      if (!row) {
        return;
      }

      const checkpointRepo = await lookupRepository(ctx, 'checkpoint');
      const [cp] = await checkpointRepo.readByQuery({
        filter: {
          ac_device_id: deviceId,
        },
      });
      if (!cp) {
        return;
      }

      const bevRepo = await lookupRepository(ctx, 'biostar_event');
      await bevRepo.createOne({
        type: 'BypassDetected',
        checkpoint: cp.id,
        biostar_user: userId,
        at: new Date(),
      });

      // data.Event = {
      //   id: '0',
      //   event_type_id: {
      //     code: '4102',
      //     name: 'VERIFY_SUCCESS_CARD',
      //     description: '',
      //     enable_alert: 'false',
      //     alertable: 'false',
      //     alert_name: '',
      //     alert_message: '',
      //   },
      //   index: '412263',
      //   datetime: '2025-01-19T18:58:18.00Z',
      //   server_datetime: '2025-01-20T01:58:20.00Z',
      //   device_id: { id: '575632058', name: 'WG01 Reader' },
      //   user_id: { user_id: '11', name: 'Anes', photo_exists: 'false' },
      //   tna_key: '0',
      //   parameter: '-1',
      //   is_dst: '0',
      //   timezone: { half: '0', hour: '7', negative: '0' },
      //   temperature: '0',
      // };
      return;
    }

    // if (eventType === IDENTIFY_SUCCESS_FINGERPRINT) {
    if (eventType === IDENTIFY_SUCCESS_FACE) {
      const userId = data.Event.user_id.user_id;
      const deviceId = data.Event.device_id.id;

      const checkpointRepo = await lookupRepository(ctx, 'checkpoint');
      const [cp] = await checkpointRepo.readByQuery({
        filter: {
          ac_device_id: { _eq: deviceId },
        },
      });
      if (!cp) {
        return;
      }

      const bevRepo = await lookupRepository(ctx, 'biostar_event');
      await bevRepo.createOne({
        type: 'FaceDetected',
        checkpoint: cp.id,
        biostar_user: userId,
        at: new Date(),
      });
      return;
    }
  });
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
