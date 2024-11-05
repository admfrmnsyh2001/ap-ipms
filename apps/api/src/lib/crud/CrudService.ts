import type knex from 'knex';
import { NotFoundError } from './NotFoundError.js';
import type { Query, QueryResult } from './Query.js';
import type { EventDispatcher } from './EventDispatcher.js';
import { ItemCreated } from './events/ItemCreated.js';
import { ItemUpdated } from './events/ItemUpdated.js';
import { ItemDeleted } from './events/ItemDeleted.js';
import type { Schema } from '@roh/schema';
import type { Item } from './Item.js';
import { DomainError } from './DomainError.js';

export interface CrudServiceOpts {
  db: knex.Knex;
  schema: Schema;
  eventDispatcher: EventDispatcher;
}

export class CrudService {
  readonly schema: Schema;
  private readonly db: knex.Knex;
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

  async count(collection: string, _?: Query): Promise<number> {
    const countResult = await this.db(collection).count().first();
    const count = countResult ? Number(countResult['count(*)']) : 0;

    return count;
  }

  async search(collection: string, query?: Query): Promise<QueryResult> {
    const items = await this.withQuery(this.db(collection), collection, query);
    const count = await this.count(collection, query);

    return {
      items: items.map((item) => this.prepare(collection, item)),
      count,
    };
  }

  private withQuery<T extends knex.Knex.QueryBuilder>(knexQuery: T, collection: string, query?: Query): T {
    if (!query) {
      return knexQuery;
    }

    let result = knexQuery;

    if (query.search) {
      result = this.withQuerySearch(result, collection, query.search);
    }

    return result;
  }

  private withQuerySearch<T extends knex.Knex.QueryBuilder>(knexQuery: T, collection: string, search: string): T {
    if (!search) {
      return knexQuery;
    }

    return knexQuery.andWhere((knexQuery: T) => {
      const col = this.schema.collection(collection);
      for (const name of col.fieldNames) {
        const field = col.field(name);

        if (field.type === 'integer' || field.type === 'float') {
          const numSearch = Number(search);
          if (Number.isNaN(numSearch)) {
            continue;
          }
          knexQuery.orWhere(field.name, '=', numSearch);
          continue;
        }

        if (field.type === 'string' || field.type === 'text') {
          knexQuery.orWhereRaw('LOWER(??) LIKE ?', [`${collection}.${name}`, `%${search.toLowerCase()}%`]);
        }
      }
    }) as T;
  }

  private prepare(collection: string, item: Item): Item {
    const colSchema = this.schema.collection(collection);

    const result: Item = {};
    for (const key of colSchema.fieldNames) {
      const field = colSchema.field(key);
      if (field.private) {
        continue;
      }

      const value = item[key];
      result[key] = value;
    }

    return result;
  }

  async read(collection: string, key: string): Promise<Item> {
    const item = await this.db(collection).where(this.primaryKeyOf(collection), key).first();

    if (!item) {
      throw new NotFoundError();
    }

    return this.prepare(collection, item);
  }

  async create(collection: string, item: Item): Promise<void> {
    const [key] = await this.db(collection).insert(item);
    this.eventDispatcher.dispatch(new ItemCreated(collection, `${key}`, item));
  }

  async update(collection: string, key: string, item: Item): Promise<void> {
    if (Object.keys(item).length === 0) {
      throw new DomainError('nothing to update');
    }

    await this.db(collection).where(this.primaryKeyOf(collection), key).update(item);
    this.eventDispatcher.dispatch(new ItemUpdated(collection, key, item));
  }

  async delete(collection: string, key: string): Promise<void> {
    await this.db(collection).where(this.primaryKeyOf(collection), key).delete();
    this.eventDispatcher.dispatch(new ItemDeleted(collection, key));
  }

  private primaryKeyOf(collection: string): string {
    return this.schema.collection(collection).primaryKey();
  }
}
