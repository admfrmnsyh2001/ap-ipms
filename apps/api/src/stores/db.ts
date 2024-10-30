import knex from 'knex';
import { config, type DbConfig } from './config.js';
import fs from 'node:fs';
import path from 'node:path';

function createDb(config: DbConfig): knex.Knex {
  if (config.client === 'sqlite') {
    const filename = config.filename;
    if (typeof filename !== 'string') {
      throw new Error('invalid db filename');
    }

    fs.mkdirSync(path.dirname(filename), { recursive: true });

    return knex({
      client: 'better-sqlite3',
      connection: {
        filename,
      },
      useNullAsDefault: true,
    });
  }

  throw new Error('unsupported db');
}

export const db = createDb(config.db);
