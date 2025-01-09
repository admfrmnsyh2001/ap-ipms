import type { Item } from './Item.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';

export interface FieldInfo {
  name: string;
  type: string;
  required: boolean;
}

export interface CollectionInfo {
  name: string;
  fields: FieldInfo[];
}

export interface Dao {
  inspect(collection: string): Promise<CollectionInfo>;
  search(collection: string, query?: Query): Promise<QueryResult>;
  create(collection: string, item: Item): Promise<void>;
  read(collection: string, key: string): Promise<Item>;
  update(collection: string, key: string, item: Item): Promise<void>;
  delete(collection: string, key: string): Promise<void>;
}
