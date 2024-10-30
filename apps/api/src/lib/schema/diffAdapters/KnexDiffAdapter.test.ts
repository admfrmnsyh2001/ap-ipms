import knex from 'knex';
import { describe, it, expect } from 'vitest';
import { Field, type FieldInfo } from '../Field.js';
import { KnexDiffAdapter } from './KnexDiffAdapter.js';
import { AddCollection } from '../diffs/AddCollection.js';
import { Collection } from '../Collection.js';
import { AddField } from '../diffs/AddField.js';
import { AddIndex } from '../diffs/AddIndex.js';
import { SchemaIndex } from '../SchemaIndex.js';
import { SchemaInspector } from 'knex-schema-inspector';
import { AlterField } from '../diffs/AlterField.js';
import { RemoveCollection } from '../diffs/RemoveCollection.js';
import { RemoveField } from '../diffs/RemoveField.js';
import { RemoveIndex } from '../diffs/RemoveIndex.js';

describe('KnexApplier', () => {
  describe('#applyAddCollection', () => {
    it('apply add collection', async () => {
      const db = testDB();

      const adapter = new KnexDiffAdapter(db);
      await adapter.applyAddCollection(
        new AddCollection(
          new Collection({
            name: 'foo',
            fields: [{ name: 'id', type: 'integer', auto: 'increment' }],
          }),
        ),
      );

      const inspector = SchemaInspector(db);
      expect(await inspector.tableInfo('foo')).toBeTruthy();
    });
  });

  describe('#applyAddField', () => {
    it('apply add field', async () => {
      const db = testDB();

      await db.schema.createTable('foo', (table) => {
        table.increments('id');
      });

      const adapter = new KnexDiffAdapter(db);
      await adapter.applyAddField(
        new AddField(
          'foo',
          new Field({
            name: 'bar',
            type: 'integer',
          }),
        ),
      );

      const inspector = SchemaInspector(db);
      expect((await inspector.tableInfo('foo')).sql).toMatch(/bar/);
    });
  });

  describe('#applyAddIndex', () => {
    it('apply add index', async () => {
      const db = testDB();

      await db.schema.createTable('foo', (table) => {
        table.increments('id');
        table.string('code').notNullable();
      });

      const adapter = new KnexDiffAdapter(db);
      await adapter.applyAddIndex(
        new AddIndex(
          'foo',
          new SchemaIndex({
            unique: true,
            fields: ['code'],
          }),
        ),
      );

      const inspector = SchemaInspector(db);
      const info = (await inspector.columnInfo()).find((info) => info.name === 'code');
      expect(info?.is_unique).toStrictEqual(true);
    });
  });

  describe('#applyAlterField', () => {
    it('apply alter field', async () => {
      const db = testDB();

      await db.schema.createTable('foo', (table) => {
        table.increments('id');
        table.string('code').notNullable();
      });

      const adapter = new KnexDiffAdapter(db);
      await adapter.applyAlterField(
        new AlterField(
          'foo',
          new Field({
            name: 'code',
            type: 'integer',
            required: true,
          }),
        ),
      );

      const inspector = SchemaInspector(db);
      const info = (await inspector.columnInfo()).find((info) => info.name === 'code');
      expect(info?.data_type).toStrictEqual('integer');
      expect(info?.is_nullable).toStrictEqual(false);
    });
  });

  describe('#applyRemoveCollection', () => {
    it('apply remove collection', async () => {
      const db = testDB();

      await db.schema.createTable('foo', (table) => {
        table.increments('id');
        table.string('code').notNullable();
      });

      const adapter = new KnexDiffAdapter(db);
      await adapter.applyRemoveCollection(new RemoveCollection('foo'));

      const inspector = SchemaInspector(db);
      expect(await inspector.hasTable('foo')).toStrictEqual(false);
    });
  });

  describe('#applyRemoveField', () => {
    it('apply remove field', async () => {
      const db = testDB();

      await db.schema.createTable('foo', (table) => {
        table.increments('id');
        table.string('code').notNullable().unique();
      });

      const adapter = new KnexDiffAdapter(db);
      await adapter.applyRemoveField(new RemoveField('foo', 'code'));

      const inspector = SchemaInspector(db);
      expect((await inspector.columnInfo('foo')).length).toStrictEqual(1);
    });
  });

  describe('#applyRemoveIndex', () => {
    it('apply remove index', async () => {
      const db = testDB();

      await db.schema.createTable('foo', (table) => {
        table.increments('id');
        table.string('code').notNullable().unique();
      });

      const adapter = new KnexDiffAdapter(db);
      await adapter.applyRemoveIndex(
        new RemoveIndex(
          'foo',
          new SchemaIndex({
            unique: true,
            fields: ['code'],
          }),
        ),
      );

      const inspector = SchemaInspector(db);
      expect((await inspector.columnInfo('foo', 'code')).is_unique).toStrictEqual(false);
    });
  });

  describe('#buildColumn()', () => {
    it('build column', async () => {
      const tests: { field: FieldInfo; test: RegExp }[] = [
        { field: { name: 'field', type: 'integer', auto: 'increment' }, test: /autoincrement/ },
        { field: { name: 'field', type: 'integer' }, test: / integer/ },
        { field: { name: 'field', type: 'string' }, test: /varchar\(255\)/ },
        { field: { name: 'field', type: 'text' }, test: /text/ },
        { field: { name: 'field', type: 'boolean' }, test: /boolean/ },
        { field: { name: 'field', type: 'binary' }, test: /blob/ },
        { field: { name: 'field', type: 'float' }, test: /float/ },
        { field: { name: 'field', type: 'datetime' }, test: /datetime/ },
        { field: { name: 'field', type: 'date' }, test: /date/ },
        { field: { name: 'field', type: 'time' }, test: /time/ },
        { field: { name: 'field', type: 'json' }, test: /json/ },
        { field: { name: 'field', type: 'integer', primary: true }, test: /not null, primary key \(`field`\)/ },
        { field: { name: 'field', type: 'integer', required: true }, test: /not null/ },
      ];

      for (const t of tests) {
        const db = testDB();
        await db.schema.createTable('bar', (table) => {
          const adapter = new KnexDiffAdapter(db);
          adapter.buildColumn(table, new Field(t.field));
        });

        const inspector = SchemaInspector(db);
        expect((await inspector.tableInfo('bar')).sql).toMatch(t.test);
      }
    });
  });

  describe('#buildFkey()', () => {
    it('build fkey', async () => {
      const db = testDB();
      await db.schema.createTable('foo', (table) => {
        table.increments('id');
      });

      await db.schema.createTable('bar', (table) => {
        table.integer('foo_id');
        const adapter = new KnexDiffAdapter(db);
        adapter.buildFkey(
          table,
          new Field({
            name: 'foo_id',
            type: 'integer',
            relation: {
              collection: 'foo',
              field: 'id',
            },
          }),
        );
      });

      const inspector = SchemaInspector(db);
      const fks = await inspector.foreignKeys('bar');
      expect(fks[0].column).toStrictEqual('foo_id');
      expect(fks[0].foreign_key_table).toStrictEqual('foo');
      expect(fks[0].foreign_key_column).toStrictEqual('id');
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
