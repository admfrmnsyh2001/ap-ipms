import type { Entity } from './Entity.js';

export type Filter = Record<string, unknown>;

export interface Query {
  filter?: Filter;
  offset?: number;
  limit?: number;
}

export interface Repository<TEntity extends Entity = Entity> {
  search(query?: Query): Promise<TEntity[]>;
  get(pk: string): Promise<TEntity>;
  add(entity: TEntity): Promise<void>;
  update(entity: TEntity): Promise<void>;
  remove(entity: TEntity): Promise<void>;
}
