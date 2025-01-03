import type { Item } from './Item.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';

export interface Dao {
  search(collection: string, query?: Query): Promise<QueryResult>;
  create(collection: string, item: Item): Promise<void>;
  read(collection: string, key: string): Promise<Item>;
  update(collection: string, key: string, item: Item): Promise<void>;
  delete(collection: string, key: string): Promise<void>;
}
