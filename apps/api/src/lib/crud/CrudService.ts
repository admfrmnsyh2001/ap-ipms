import type { Schema } from '@lib/schema/Schema.js';
import type knex from 'knex';
import { NotFoundError } from './NotFoundError.js';
import type { Query } from './Query.js';
import type { EventDispatcher } from './EventDispatcher.js';
import { EntityCreated } from './events/EntityCreated.js';
import { EntityUpdated } from './events/EntityUpdated.js';
import { EntityDeleted } from './events/EntityDeleted.js';

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export type Row = Record<string, any>;

export interface CrudServiceOpts {
  db: knex.Knex;
  schema: Schema;
  eventDispatcher: EventDispatcher;
}

export class CrudService {
  private readonly db: knex.Knex;
  private readonly schema: Schema;
  private readonly eventDispatcher: EventDispatcher;

  constructor(opts: CrudServiceOpts) {
    this.db = opts.db;
    this.schema = opts.schema;
    this.eventDispatcher = opts.eventDispatcher;
  }

  assertCollection(collection: string) {
    if (!this.schema.collectionNames.includes(collection)) {
      throw new NotFoundError();
    }
  }

  async search(collection: string, _?: Query): Promise<Row[]> {
    const rows = await this.db(collection);
    return rows;
  }

  async read(collection: string, key: string): Promise<Row> {
    const row = await this.db(collection).where(this.primaryKeyOf(collection), key).first();

    if (!row) {
      throw new NotFoundError();
    }

    return row;
  }

  async create(collection: string, row: Row): Promise<void> {
    const [key] = await this.db(collection).insert(row);
    this.eventDispatcher.dispatch(new EntityCreated(collection, `${key}`, row));
  }

  async update(collection: string, key: string, row: Row): Promise<void> {
    await this.db(collection).where(this.primaryKeyOf(collection), key).update(row);
    this.eventDispatcher.dispatch(new EntityUpdated(collection, key, row));
  }

  async delete(collection: string, key: string): Promise<void> {
    await this.db(collection).where(this.primaryKeyOf(collection), key).delete();
    this.eventDispatcher.dispatch(new EntityDeleted(collection, key));
  }

  private primaryKeyOf(collection: string): string {
    return this.schema.collection(collection).primaryKey();
  }
}
