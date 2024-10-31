import type { EntityMapper } from './EntityMapper.js';
import type { Repository } from './Repository.js';

export interface CrudManager {
  getRepository<TEntity extends object>(name: string): Repository<TEntity>;
  getMapper<TEntity extends object>(name: string): EntityMapper<TEntity>;
}
