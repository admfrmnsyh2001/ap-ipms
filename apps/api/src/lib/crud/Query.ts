import type { Item } from './Item.js';

export interface Filter {
  [key: string]: unknown;
}

export interface Query {
  search?: string;
  filter?: Filter;
  offset?: number;
  limit?: number;
}

export interface QueryResult {
  items: Item[];
  count: number;
}
