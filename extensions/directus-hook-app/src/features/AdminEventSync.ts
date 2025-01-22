import type { EndpointExtensionContext } from '@directus/extensions';
import { DomainError } from '../lib/domain/DomainError.js';
import { lookupRepository } from '../lib/domain/lookupRepository.js';
import type { AdminEvent } from './AdminEvent.js';
import { BiostarUserManager } from './BiostarUserManager.js';

export class AdminEventSync {
  private running = false;

  constructor(
    private ctx: EndpointExtensionContext,
    private centralUrl: string,
    private centralToken: string,
  ) {}

  async sync() {
    if (this.running) {
      throw new DomainError('adminevent sync on progress');
    }

    try {
      this.running = true;
      const localRepo = await lookupRepository(this.ctx, 'local_adminevent');
      const [row] = await localRepo.readByQuery({ sort: ['-id'], limit: 1 });
      let lastId = row?.id ?? 0;

      const admineventUrl = `${this.centralUrl}/items/adminevent?filter[id][_gt]=${lastId}&sort[]=id&limit=-1`;

      const resp = await fetch(admineventUrl, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${this.centralToken}`,
        },
      });

      if (!resp.ok) {
        throw new DomainError('invalid central adminevent result');
      }

      const { data } = await resp.json();
      const events = data;

      for (const event of events) {
        await this.processEvent(event);
        lastId = event.id;
      }

      return lastId;
    } finally {
      this.running = false;
    }
  }

  async processEvent(evt: AdminEvent) {
    console.info(`process adminevent: ${JSON.stringify(evt)}`);
    // console.info('evt', evt);
    switch (evt.name) {
      case 'UserCreated':
        await this.processUserCreated(evt);
        break;
      case 'UserUpdated':
        await this.processUserUpdated(evt);
        break;
      case 'UserDeleted':
        await this.processUserDeleted(evt);
        break;
      case 'ItemCreated':
        await this.processItemCreated(evt);
        break;
      case 'ItemUpdated':
        await this.processItemUpdated(evt);
        break;
      case 'ItemDeleted':
        await this.processItemDeleted(evt);
        break;
      default:
        throw new DomainError(`unsupported event: ${evt.name}`);
    }

    const repo = await lookupRepository(this.ctx, 'local_adminevent');
    repo.createOne(evt, { emitEvents: false });
  }

  async processUserCreated(evt: AdminEvent) {
    const repo = await lookupUserRepository(this.ctx);

    try {
      const exist = await repo.readOne(evt.key);
      if (exist) {
        return;
      }
    } catch {}

    await repo.createOne(
      {
        id: evt.key,
        ...evt.payload,
      },
      { emitEvents: false },
    );
  }

  async processUserUpdated(evt: AdminEvent) {
    const userRepo = await lookupUserRepository(this.ctx);
    await userRepo.updateOne(evt.key, evt.payload, { emitEvents: false });
  }

  async processUserDeleted(evt: AdminEvent) {
    const userRepo = await lookupUserRepository(this.ctx);
    await userRepo.deleteOne(evt.key, { emitEvents: false });
  }

  async processItemCreated(evt: AdminEvent) {
    const repo = await lookupRepository(this.ctx, evt.collection);
    let exist = false;
    try {
      exist = await repo.readOne(evt.key);
    } catch {}

    const row = {
      id: evt.key,
      ...evt.payload,
    };

    if (!exist) {
      await repo.createOne(row, { emitEvents: false });
    }

    if (evt.collection === 'driver') {
      const manager = new BiostarUserManager(this.ctx);

      const userId = (Number(row.id) + 1000).toString();
      await manager.ensure({
        userId,
        name: row.name,
        valid_from: row.valid_from,
        valid_to: row.valid_to,
      });

      if (evt.payload.photo) {
        await manager.changeFaceTemplate({
          userId,
          photo: row.photo,
        });
      }
    }
  }

  async processItemUpdated(evt: AdminEvent) {
    const repo = await lookupRepository(this.ctx, evt.collection);
    await repo.updateOne(evt.key, evt.payload, { emitEvents: false });

    if (evt.collection === 'driver') {
      const row = await repo.readOne(evt.key);
      const manager = new BiostarUserManager(this.ctx);

      const userId = (Number(row.id) + 1000).toString();
      await manager.ensure({
        userId,
        name: row.name,
        valid_from: row.valid_from,
        valid_to: row.valid_to,
      });

      if (evt.payload.photo) {
        await manager.changeFaceTemplate({
          userId,
          photo: row.photo,
        });
      }
    }
  }

  async processItemDeleted(evt: AdminEvent) {
    const repo = await lookupRepository(this.ctx, evt.collection);
    await repo.deleteOne(evt.key, { emitEvents: false });

    if (evt.collection === 'driver') {
      const manager = new BiostarUserManager(this.ctx);

      const userId = (Number(evt.key) + 1000).toString();
      await manager.remove(userId);
    }
  }
}

async function lookupUserRepository(ctx: EndpointExtensionContext) {
  const schema = await ctx.getSchema();
  return new ctx.services.UsersService({ schema, knex: ctx.database });
}
