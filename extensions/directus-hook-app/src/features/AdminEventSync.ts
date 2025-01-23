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

    async function exists(key: string) {
      try {
        await repo.readOne(key);
        return true;
      } catch {
        return false;
      }
    }

    const ex = await exists(evt.key);
    if (!ex) {
      const row = {
        id: evt.key,
        ...evt.payload,
      };
      await repo.createOne(row, { emitEvents: false });
    }

    await this.processItemFiles(evt);

    if (evt.collection === 'driver') {
      await this.processDriverEnsureBiostarUser(evt);
    }
  }

  async processItemUpdated(evt: AdminEvent) {
    const repo = await lookupRepository(this.ctx, evt.collection);
    await repo.updateOne(evt.key, evt.payload, { emitEvents: false });

    await this.processItemFiles(evt);

    if (evt.collection === 'driver') {
      await this.processDriverEnsureBiostarUser(evt);
    }
  }

  async processItemDeleted(evt: AdminEvent) {
    const repo = await lookupRepository(this.ctx, evt.collection);
    await repo.deleteOne(evt.key, { emitEvents: false });

    if (evt.collection === 'driver') {
      await this.processDriverRemoveBiostarUser(evt);
    }
  }

  private async processDriverEnsureBiostarUser(evt: AdminEvent) {
    const userId = generateBiostarUserId(evt.key);
    const repo = await lookupRepository(this.ctx, 'driver');

    if (evt.name === 'ItemCreated') {
      await repo.updateOne(evt.key, { biostar_user: userId }, { emitEvents: false });
    }

    try {
      const driver = await repo.readOne(evt.key);

      const manager = new BiostarUserManager(this.ctx);
      await manager.ensure({
        userId,
        name: driver.name,
        valid_from: driver.valid_from,
        valid_to: driver.valid_to,
      });

      if (evt.payload.photo) {
        await manager.changeFaceTemplate({
          userId,
          photo: driver.photo,
        });
      }
    } catch (err) {
      console.error('process driver ensure biostar user failed', err);
    }
  }

  private async processDriverRemoveBiostarUser(evt: AdminEvent) {
    try {
      const userId = generateBiostarUserId(evt.key);
      const manager = new BiostarUserManager(this.ctx);
      await manager.remove(userId);
    } catch (err) {
      console.error('process driver remove biostar user failed', err);
    }
  }

  private async processItemFiles(evt: AdminEvent) {
    const schema = await this.ctx.getSchema();
    const fileRepo = new this.ctx.services.FilesService({ schema, knex: this.ctx.database });

    const fileExists = async (fileId: string) => {
      try {
        await fileRepo.readOne(fileId);
        return true;
      } catch {
        return false;
      }
    };

    const findFilename = (disposition?: string | null) => {
      if (!disposition) {
        return '';
      }

      const start = disposition.indexOf('filename="') + 10;
      const end = disposition.indexOf('"', start);
      const filename = disposition.substring(start, end);
      return filename;
    };

    const processFile = async (fileId: string) => {
      const fileUrl = `${this.centralUrl}/assets/${fileId}`;
      const resp = await fetch(fileUrl);
      if (!resp.ok) {
        console.error('process item file: central file url not ok');
        return;
      }

      if (await fileExists(fileId)) {
        console.error('process item file: already exists');
        return;
      }

      const type = resp.headers.get('Content-Type')?.split(';')?.[0] ?? 'application/octet-stream';
      const filename = findFilename(resp.headers.get('Content-Disposition'));

      await fileRepo.uploadOne(resp.body, {
        id: fileId,
        storage: 'local',
        type,
        filename_download: filename,
      });
    };

    if (evt.payload.photo) {
      await processFile(evt.payload.photo);
    }

    if (evt.payload.document) {
      await processFile(evt.payload.document);
    }
  }
}

async function lookupUserRepository(ctx: EndpointExtensionContext) {
  const schema = await ctx.getSchema();
  return new ctx.services.UsersService({ schema, knex: ctx.database });
}

function generateBiostarUserId(key: string): string {
  const userId = (Number(key) + 1000).toString();
  return userId;
}
