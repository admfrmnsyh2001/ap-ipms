import type { Item } from './Item.js';

export type Filter = Record<string, unknown>;

export interface Query {
  filter?: Filter;
  offset?: number;
  limit?: number;
}

export interface QueryResult {
  items: Item[];
  count: number;
}
