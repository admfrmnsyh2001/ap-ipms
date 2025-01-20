import { defineHook } from '@directus/extensions-sdk';
import { lookupRepository } from '../lib/domain/lookupRepository.js';
import { rb } from '../stores/rb.js';

export const onBypassDetectedCreateBypass = defineHook((hooks, ctx) => {
  hooks.action('biostar_event.items.create', async (meta) => {
    if (meta.payload.type !== 'BypassDetected') {
      return;
    }

    const repo = await lookupRepository(ctx, 'bypass');

    await repo.createOne({
      checkpoint: meta.payload.checkpoint,
      biostar_user: meta.payload.biostar_user,
      occurred_at: meta.payload.at,
    });

    const checkpointRepo = await lookupRepository(ctx, 'checkpoint');
    const checkpoint = await checkpointRepo.readOne(meta.payload.checkpoint);
    if (!checkpoint) {
      throw new Error('invalid checkpoint');
    }

    await rb.hold(checkpoint.rb_ip);
  });
});
