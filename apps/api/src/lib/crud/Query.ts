import type { Item } from './Item.js';

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
type Value = any;

export type FilterOperator = '_eq' | '_neq' | '_lt' | '_lte' | '_gt' | '_gte' | '_in' | '_nin';

export type FilterOp = {
  [key in FilterOperator]: Value;
};

export interface Filter {
  [key: string]: Value | FilterOp;
}

export interface Query {
  fields?: string[];
  search?: string;
  filter?: Filter;
  offset?: number;
  limit?: number;
  sort?: string[];
}

export interface QueryResult {
  items: Item[];
  count: number;
}
