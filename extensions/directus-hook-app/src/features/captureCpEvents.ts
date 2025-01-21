import { defineHook } from '@directus/extensions-sdk';
import { lookupRepository } from '../lib/domain/lookupRepository.js';
import { rb } from '../stores/rb.js';

export const captureCpEvents = defineHook((hooks, ctx) => {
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

  hooks.action('cpevent.items.create', async (meta) => {
    if (meta.payload.name === 'BypassChecked') {
      return;
    }

    const checkpointRepo = await lookupRepository(ctx, 'checkpoint');
    const checkpoint = await checkpointRepo.readOne(meta.payload.checkpoint);
    if (!checkpoint) {
      throw new Error('invalid checkpoint');
    }

    if (meta.payload.name === 'TemporaryChecked') {
      await rb.hold(checkpoint.rb_ip);
      return;
    }

    await rb.open(checkpoint.rb_ip);
  });

  hooks.action('bypass.items.update', async (meta) => {
    const key = meta.keys[0];
    if (!key) {
      throw new Error('no bypass to update');
    }

    const bypassRepo = await lookupRepository(ctx, 'bypass');
    const bypass = await bypassRepo.readOne(key, {
      fields: ['*', 'checkpoint.*'],
    });

    const cpeRepo = await lookupRepository(ctx, 'cpevent');
    await cpeRepo.createOne({
      name: 'BypassChecked',
      checkpoint: bypass.checkpoint.id,
      type: bypass.checkpoint.type,
      bus: bypass.bus,
      truck: bypass.truck,
      car: bypass.car,
      motorcycle: bypass.motorcycle,
      other: bypass.other,
      by: bypass.reported_by,
      approved_by: bypass.reported_by,
      at: bypass.reported_at,
      payload: {
        title: bypass.title,
        description: bypass.description,
      },
    });
  });
});
