import { defineHook } from '@directus/extensions-sdk';
import { lookupBiostarClient } from '../stores/biostarClient.js';
import { lookupRepository } from '../lib/domain/lookupRepository.js';

// const IDENTIFY_SUCCESS_FINGERPRINT = '4865';
const IDENTIFY_SUCCESS_FACE = '4867';
const VERIFY_SUCCESS_CARD = '4102';

export const captureBiostarEvents = defineHook(async (_, ctx) => {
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
