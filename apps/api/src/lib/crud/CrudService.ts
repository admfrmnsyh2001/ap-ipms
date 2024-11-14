import type knex from 'knex';
import type { Filter, Query, QueryResult } from './Query.js';
import type { EventDispatcher } from '@lib/fw/EventDispatcher.js';
import { ItemCreated } from './events/ItemCreated.js';
import { ItemUpdated } from './events/ItemUpdated.js';
import { ItemDeleted } from './events/ItemDeleted.js';
import type { Schema } from '@roh/schema';
import type { Item } from './Item.js';
import { DomainError } from '@lib/fw/DomainError.js';
import { NotFoundError } from '@lib/fw/NotFoundError.js';

export type CrudFilterFn = (item: Item, operation: string) => Promise<Item> | Item;

export type CrudOperation = 'create' | 'update';

interface CollectionFilter {
  create?: CrudFilterFn[];
  update?: CrudFilterFn[];
}

interface CollectionFilters {
  [key: string]: CollectionFilter;
}

export interface CrudServiceOpts {
  db: knex.Knex;
  schema: Schema;
  eventDispatcher: EventDispatcher;
  filters?: CollectionFilters;
}

interface Join {
  collection: string;
  field: string;
  fk: string;
}

export class CrudService {
  readonly schema: Schema;
  private readonly db: knex.Knex;
  private readonly eventDispatcher: EventDispatcher;
  private readonly filters = new Map<string, CollectionFilter>();

  constructor(opts: CrudServiceOpts) {
    this.db = opts.db;
    this.schema = opts.schema;
    this.eventDispatcher = opts.eventDispatcher;
    if (opts.filters) {
      this.filters = new Map(Object.entries(opts.filters));
    }
  }

  async search(collection: string, query?: Query): Promise<QueryResult> {
    this.assertCollection(collection);

    const items = await this.query(collection, query);
    const count = await this.count(collection, query);
    return { items, count };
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
    this.assertCollection(collection);

    const item = await this.db(collection).where(this.primaryKeyOf(collection), key).first();

    if (!item) {
      throw new NotFoundError();
    }

    return this.prepare(collection, item);
  }

  async create(collection: string, item: Item): Promise<void> {
    this.assertCollection(collection);

    const filteredItem = await this.filter(collection, item, 'create');
    const [key] = await this.db(collection).insert(filteredItem);
    this.eventDispatcher.dispatch(new ItemCreated(collection, `${key}`, item));
  }

  async update(collection: string, key: string, item: Item): Promise<void> {
    this.assertCollection(collection);

    if (Object.keys(item).length === 0) {
      throw new DomainError('nothing to update');
    }

    const filteredItem = await this.filter(collection, item, 'update');
    await this.db(collection).where(this.primaryKeyOf(collection), key).update(filteredItem);
    this.eventDispatcher.dispatch(new ItemUpdated(collection, key, item));
  }

  async delete(collection: string, key: string): Promise<void> {
    this.assertCollection(collection);

    await this.db(collection).where(this.primaryKeyOf(collection), key).delete();
    this.eventDispatcher.dispatch(new ItemDeleted(collection, key));
  }

  private async filter(collection: string, item: Item, operation: CrudOperation): Promise<Item> {
    const filters = this.filters.get(collection)?.[operation] ?? [];

    let result = item;

    for (const filter of filters) {
      result = await filter(result, operation);
    }

    return result;
  }

  private primaryKeyOf(collection: string): string {
    return this.schema.collection(collection).primaryKey();
  }

  private assertCollection(collection: string) {
    if (!this.schema.collectionNames.includes(collection)) {
      throw new NotFoundError();
    }
  }

  private async count(collection: string, _?: Query): Promise<number> {
    this.assertCollection(collection);

    const countResult = await this.db(collection).count().first();
    const count = countResult ? Number(countResult['count(*)']) : 0;

    return count;
  }

  private async query(collection: string, query?: Query): Promise<Item[]> {
    const knexQuery = this.db(collection);

    if (query?.filter) {
      const filter = query.filter;
      knexQuery.andWhere((q) => {
        const keys = Object.keys(filter) as (keyof Filter)[];
        for (const key of keys) {
          const opOrValue = filter[key];
          if (typeof opOrValue !== 'object') {
            q.andWhere(key, opOrValue);
            continue;
          }

          const opKeys = Object.keys(opOrValue);
          for (const opKey of opKeys) {
            switch (opKey) {
              case '_eq':
                q.andWhere(key, '=', opOrValue[opKey]);
                break;
              case '_neq':
                q.andWhere(key, '!=', opOrValue[opKey]);
                break;
              case '_lt':
                q.andWhere(key, '<', opOrValue[opKey]);
                break;
              case '_lte':
                q.andWhere(key, '<=', opOrValue[opKey]);
                break;
              case '_gt':
                q.andWhere(key, '>', opOrValue[opKey]);
                break;
              case '_gte':
                q.andWhere(key, '>=', opOrValue[opKey]);
                break;
              case '_in':
                q.andWhere(key, 'in', opOrValue[opKey]);
                break;
              case '_nin':
                q.andWhereNot(key, 'in', opOrValue[opKey]);
                break;
              default:
                throw new Error(`unsupported operand:${opKey}`);
            }
          }
        }
      });
    }

    if (query?.search) {
      this.querySearch(knexQuery, collection, query.search);
    }

    if (query?.offset) {
      knexQuery.offset(query.offset);
    }

    if (query?.limit) {
      knexQuery.limit(query.limit);
    }

    if (query?.sort) {
      knexQuery.orderBy(
        query.sort.map((s) => (s.startsWith('-') ? { column: s.slice(1), order: 'desc' } : { column: s })),
      );
    }

    const items = await knexQuery;

    const joins = this.getJoins(collection, query);
    const joinLookups = await Promise.all(
      joins.map(async (join) => {
        const joinQuery: Query = {
          filter: {
            [join.field]: {
              _in: items.map((item) => item[join.fk]),
            },
          },
        };

        const result: Record<string, Item> = {};
        const joinItems = await this.query(join.collection, joinQuery);
        for (const joinItem of joinItems) {
          result[joinItem[join.field]] = joinItem;
        }
        return result;
      }),
    );

    return items.map((item) => {
      const result = { ...item };
      for (const index in joins) {
        const join = joins[index];
        const lookup = joinLookups[index];
        result[join.fk] = lookup[item[join.fk]];
      }
      return this.prepare(collection, result);
    });
  }

  private getJoins(collection: string, query?: Query): Join[] {
    const colSchema = this.schema.collection(collection);
    const joins: Join[] = [];

    if (query?.fields) {
      for (const field of query.fields) {
        const segments = field.split('.');
        if (segments.length === 1) {
          continue;
        }
        const colField = segments[0];
        const fieldSchema = colSchema.field(colField);
        const relation = fieldSchema.relation;
        if (!relation) {
          throw new Error(`invalid join for field:${field}`);
        }

        joins.push({
          collection: relation.collection,
          field: relation.field,
          fk: colField,
        });
      }
    }

    return joins;
  }

  private querySearch<T extends knex.Knex.QueryBuilder>(knexQuery: T, collection: string, search: string) {
    if (!search) {
      return;
    }

    knexQuery.andWhere((knexQuery: T) => {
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
    });
  }
}
