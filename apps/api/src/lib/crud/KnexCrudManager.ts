import type { Schema } from '@lib/schema/Schema.js';
import type { Repository } from './Repository.js';
import type { CrudManager } from './CrudManager.js';
import type { Entity } from './Entity.js';
import { KnexRepository } from './KnexRepository.js';
import type knex from 'knex';
import { NotFoundError } from './NotFoundError.js';
import { DefaultEntityMapper, type EntityMapper } from './EntityMapper.js';

export class KnexCrudManager implements CrudManager {
  constructor(
    private readonly db: knex.Knex,
    private readonly schema: Schema,
  ) {}
  getRepository<TEntity extends object = Entity>(name: string): Repository<TEntity> {
    if (!this.schema.collectionNames.includes(name)) {
      throw new NotFoundError();
    }

    return new KnexRepository(name, this.schema, this.db);
  }

  getMapper<TEntity extends object>(_: string): EntityMapper<TEntity> {
    return new DefaultEntityMapper();
  }
}
