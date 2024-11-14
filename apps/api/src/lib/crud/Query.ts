import type { Item } from './Item.js';

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
type Value = any;

export interface EqOp {
  _eq: Value;
}

export interface NeqOp {
  _neq: Value;
}

export interface LtOp {
  _lt: Value;
}

export interface LteOp {
  _lte: Value;
}

export interface GtOp {
  _gt: Value;
}

export interface GteOp {
  _gte: Value;
}

export interface InOp {
  _in: Value;
}

export interface NinOp {
  _nin: Value;
}

export type FilterOp = EqOp | NeqOp | LtOp | LteOp | GtOp | GteOp | InOp | NinOp;

export interface OrFilter {
  _or: Filter[];
}

export interface AndFilter {
  _and: Filter[];
}

export type LogicalFilter = OrFilter | AndFilter;

export interface MapFilter {
  [key: string]: Value | FilterOp;
}

export type Filter = LogicalFilter | MapFilter;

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
