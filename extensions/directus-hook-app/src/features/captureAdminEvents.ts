import { lookupRepository } from '../lib/domain/lookupRepository.js';
import { defineHook } from '@directus/extensions-sdk';
import type { AdminEvent } from './AdminEvent.js';

const ADMIN_COLLECTIONS = ['local', 'checkpoint', 'organization', 'vehicle', 'driver', 'temp'];

export const captureAdminEvents = defineHook((hooks, ctx) => {
  const logger = ctx.logger;

  async function createAdminEvent(evt: AdminEvent) {
    logger.info(`admin event: ${evt.name} ${JSON.stringify(evt.payload)}`);
    const adminEventRepo = await lookupRepository(ctx, 'adminevent');
    adminEventRepo.createOne(evt);
  }

  hooks.action('users.create', async (meta) => {
    await createAdminEvent({
      name: 'UserCreated',
      collection: 'user',
      key: meta.key,
      payload: meta.payload,
      at: new Date(),
    });
  });

  hooks.action('users.update', async (meta) => {
    const payload: Record<string, unknown> = {};

    if (meta.payload.email) {
      payload.email = meta.payload.email;
    }

    if (meta.payload.first_name) {
      payload.first_name = meta.payload.first_name;
    }

    if (meta.payload.last_name) {
      payload.last_name = meta.payload.last_name;
    }

    if (meta.payload.role) {
      payload.role = meta.payload.role;
    }

    if (meta.payload.password) {
      payload.password = meta.payload.password;
    }

    if (meta.payload.description) {
      payload.description = meta.payload.description;
    }

    if (Object.keys(payload).length === 0) {
      return;
    }

    for (const key of meta.keys) {
      await createAdminEvent({
        name: 'UserUpdated',
        collection: 'user',
        key,
        payload,
        at: new Date(),
      });
    }
  });

  hooks.action('users.delete', async (meta) => {
    for (const key of meta.keys) {
      await createAdminEvent({
        name: 'UserDeleted',
        collection: 'user',
        key,
        at: new Date(),
      });
    }
  });

  hooks.action('items.create', async (meta) => {
    if (!ADMIN_COLLECTIONS.includes(meta.collection)) {
      return;
    }

    await createAdminEvent({
      name: 'ItemCreated',
      collection: meta.collection,
      key: meta.key,
      payload: meta.payload,
      at: new Date(),
    });
  });

  hooks.action('items.update', async (meta) => {
    if (!ADMIN_COLLECTIONS.includes(meta.collection)) {
      return;
    }

    for (const key of meta.keys) {
      await createAdminEvent({
        name: 'ItemUpdated',
        collection: meta.collection,
        key,
        payload: meta.payload,
        at: new Date(),
      });
    }
  });

  hooks.action('items.delete', async (meta) => {
    if (!ADMIN_COLLECTIONS.includes(meta.collection)) {
      return;
    }

    for (const key of meta.keys) {
      await createAdminEvent({
        name: 'ItemDeleted',
        collection: meta.collection,
        key,
        at: new Date(),
      });
    }
  });
});
