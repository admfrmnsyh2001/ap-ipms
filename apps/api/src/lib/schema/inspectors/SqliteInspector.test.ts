import { describe, it, expect } from 'vitest';
import knex from 'knex';
import { SqliteInspector } from './SqliteInspector.js';
import type { FieldType } from '../FieldType.js';

describe('SqliteInspector', () => {
  describe('#inspect()', () => {
    it('detect collections', async () => {
      const db = testDB();

      await db.schema.createTable('tbl1', (table) => {
        table.string('field');
      });

      await db.schema.createTable('tbl2', (table) => {
        table.string('field');
      });

      const adapter = new SqliteInspector(db);
      const schema = await adapter.inspect();
      expect(schema.collectionNames).toEqual(['tbl1', 'tbl2']);

      const schema2 = await adapter.inspect(['tbl2']);
      expect(schema2.collectionNames).toEqual(['tbl2']);
    });

    it('detect primary key', async () => {
      const tests: {
        create: (table: knex.Knex.CreateTableBuilder) => unknown;
        type: FieldType;
      }[] = [
        { create: (table) => table.increments('id'), type: 'integer' },
        { create: (table) => table.bigIncrements('id'), type: 'integer' },
        { create: (table) => table.string('id').notNullable().primary(), type: 'string' },
        { create: (table) => table.bigint('id').notNullable().primary(), type: 'integer' },
      ];

      for (const t of tests) {
        const db = testDB();
        await db.schema.createTable('tbl', t.create);
        const adapter = new SqliteInspector(db);
        const schema = await adapter.inspect();
        const field = schema.collection('tbl').field('id');
        expect(field.name).toStrictEqual('id');
        expect(field.type).toStrictEqual(t.type);
        expect(field.primary).toStrictEqual(true);
        expect(field.required).toStrictEqual(true);
        expect(field.relation).toStrictEqual(undefined);
      }
    });

    it('detect field data types', async () => {
      const db = testDB();

      const tests: [string, FieldType][] = [
        ['integer', 'integer'],
        ['bigInteger', 'integer'],
        ['tinyint', 'integer'],
        ['smallint', 'integer'],
        ['mediumint', 'integer'],
        ['bigint', 'integer'],
        ['text', 'text'],
        ['string', 'string'],
        ['float', 'float'],
        ['double', 'float'],
        ['decimal', 'float'],
        ['boolean', 'boolean'],
        ['date', 'date'],
        ['datetime', 'datetime'],
        ['time', 'time'],
        ['timestamp', 'datetime'],
        ['binary', 'binary'],
        ['json', 'json'],
        ['jsonb', 'json'],
        ['uuid', 'string'],
      ];

      await db.schema.createTable('tbl', (table) => {
        table.bigIncrements('id');

        const tTable = table as unknown as { [key: string]: (s: string) => void };
        for (const [columnType] of tests) {
          tTable[columnType](`f_${columnType}`);
        }
      });

      const adapter = new SqliteInspector(db);
      const schema = await adapter.inspect();
      const collection = schema.collection('tbl');

      for (const [columnType, schemaType] of tests) {
        expect(collection.field(`f_${columnType}`).type).toEqual(schemaType);
      }
    });

    it('detect relation', async () => {
      const db = testDB();

      await db.schema.createTable('user', (table) => {
        table.bigIncrements('id');
        table.string('username');
        table.string('password');
        table.bigint('role_id');
        table.foreign('role_id').references('id').inTable('role').onUpdate('CASCADE');
      });

      await db.schema.createTable('role', (table) => {
        table.bigIncrements('id');
        table.string('name').notNullable();
      });

      const adapter = new SqliteInspector(db);
      const schema = await adapter.inspect();
      const field = schema.collection('user').field('role_id');
      expect(field.relation?.collection).toStrictEqual('role');
      expect(field.relation?.field).toStrictEqual('id');
      expect(field.relation?.onDelete).toStrictEqual('no-action');
      expect(field.relation?.onUpdate).toStrictEqual('cascade');
    });
  });
});

function testDB(): knex.Knex {
  return knex({
    client: 'better-sqlite3',
    connection: {
      filename: ':memory:',
    },
    useNullAsDefault: true,
  });
}
