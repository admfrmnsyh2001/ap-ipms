import { CrudService } from '../lib/crud/CrudService.js';
import { db } from './db.js';
import { eventDispatcher } from './eventDispatcher.js';
import { schema } from './schema.js';

export const crudService = new CrudService({ db, schema, eventDispatcher });
