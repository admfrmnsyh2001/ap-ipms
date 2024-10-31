import type knex from 'knex';
import type { Query, Repository } from './Repository.js';
import type { Schema } from '@lib/schema/Schema.js';
import type { Collection } from '@lib/schema/Collection.js';
import { NotFoundError } from './NotFoundError.js';

export class KnexRepository<TEntity extends object> implements Repository<TEntity> {
  private readonly collection: Collection;

  constructor(
    private readonly name: string,
    private readonly schema: Schema,
    private readonly db: knex.Knex,
  ) {
    this.collection = this.schema.collection(this.name);
  }

  async search(_?: Query): Promise<TEntity[]> {
    const rows = await this.db(this.name);
    return rows;
  }

  async get(pk: string): Promise<TEntity> {
    const row = await this.db(this.name).where(this.collection.primaryKey(), pk).first();

    if (!row) {
      throw new NotFoundError();
    }

    return row;
  }

  async add(entity: TEntity): Promise<void> {
    await this.db(this.name).insert(entity);
  }

  async update(entity: TEntity): Promise<void> {
    const pkField = this.collection.primaryKey();
    const pk = (entity as Record<string, unknown>)[pkField] as string;
    await this.db(this.name).where(pkField, pk).update(entity);
  }

  async remove(entity: TEntity): Promise<void> {
    const pkField = this.collection.primaryKey();
    const pk = (entity as Record<string, unknown>)[pkField] as string;
    await this.db(this.name).where(pkField, pk).delete();
  }
}
