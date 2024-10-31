import { KnexCrudManager } from '../lib/crud/KnexCrudManager.js';
import { db } from './db.js';
import { schema } from './schema.js';

export const crudManager = new KnexCrudManager(db, schema);
