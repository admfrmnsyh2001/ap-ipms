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

  hooks.action('approval.items.update', async (meta) => {
    if (meta.payload.status !== 'approved') {
      return;
    }

    const approvalRepo = await lookupRepository(ctx, 'approval');
    const approval = await approvalRepo.readOne(meta.keys[0], {
      fields: ['*', 'checkpoint.*'],
    });
    if (!approval) {
      return;
    }

    const cpeRepo = await lookupRepository(ctx, 'cpevent');
    if (approval.type === 'Expired') {
      await cpeRepo.createOne({
        name: 'ExpiredChecked',
        checkpoint: approval.checkpoint.id,
        type: approval.checkpoint.type,
        organization: approval.payload.organization.id,
        vehicle: approval.payload.vehicle.id,
        driver: approval.payload.driver.id,
        bus: approval.payload.vehicle.type === 'bus' ? 1 : 0,
        truck: approval.payload.vehicle.type === 'truck' ? 1 : 0,
        car: approval.payload.vehicle.type === 'car' ? 1 : 0,
        motorcycle: approval.payload.vehicle.type === 'motorcycle' ? 1 : 0,
        other: approval.payload.vehicle.type === 'other' ? 1 : 0,
        by: approval.created_by,
        approved_by: approval.by,
        at: approval.at,
        payload: {
          evidence_1: approval.payload.vehicleCheck.evidence_1,
          evidence_2: approval.payload.vehicleCheck.evidence_2,
          vehicle_doc: approval.payload.vehicleCheck?.document,
          driver_doc: approval.payload.driverCheck?.document,
        },
      });
      return;
    }

    if (approval.type === 'Temp') {
      await cpeRepo.createOne({
        name: 'TemporaryChecked',
        checkpoint: approval.checkpoint.id,
        type: approval.checkpoint.type,
        bus: approval.payload.check.bus ?? 0,
        truck: approval.payload.check.truck ?? 0,
        car: approval.payload.check.car ?? 0,
        motorcycle: approval.payload.check.motorcycle ?? 0,
        other: approval.payload.check.other ?? 0,
        by: approval.created_by,
        approved_by: approval.by,
        at: approval.at,
        payload: {
          temp: approval.payload.temp.id,
          evidence_1: approval.payload.check.evidence_1,
          evidence_2: approval.payload.check.evidence_2,
        },
      });
      return;
    }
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
