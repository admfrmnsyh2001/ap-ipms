import knex from 'knex';
import { describe, it, expect } from 'vitest';
import { Field, type FieldInfo } from '../Field.js';
import { KnexDiffAdapter } from './KnexDiffAdapter.js';
import { AddCollection } from '../diffs/AddCollection.js';
import { Collection } from '../Collection.js';
import { AddField } from '../diffs/AddField.js';
import { AddIndex } from '../diffs/AddIndex.js';
import { SchemaIndex } from '../SchemaIndex.js';
import { AlterField } from '../diffs/AlterField.js';
import { RemoveCollection } from '../diffs/RemoveCollection.js';
import { RemoveField } from '../diffs/RemoveField.js';
import { RemoveIndex } from '../diffs/RemoveIndex.js';
import { SqliteInspector } from '../inspectors/SqliteInspector.js';
import { Relation } from '../Relation.js';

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

      const inspector = new SqliteInspector(db);
      expect(await inspector.getRawTable('foo')).toBeTruthy();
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

      const inspector = new SqliteInspector(db);
      expect((await inspector.getRawTable('foo')).sql).toMatch(/bar/);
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

      const inspector = new SqliteInspector(db);
      const indexes = await inspector.getRawIndexes('foo');
      expect(indexes[0].unique).toStrictEqual(1);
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

      const inspector = new SqliteInspector(db);
      const fields = await inspector.getRawColumns('foo');
      const field = fields.find((field) => field.name === 'code');
      expect(field?.type?.toLowerCase()).toStrictEqual('integer');
      expect(field?.notnull).toStrictEqual(1);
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

      const inspector = new SqliteInspector(db);
      await expect(() => inspector.getRawTable('foo')).rejects.toThrow();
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

      const inspector = new SqliteInspector(db);
      expect((await inspector.getRawColumns('foo')).length).toStrictEqual(1);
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

      const inspector = new SqliteInspector(db);
      expect((await inspector.getRawIndexes('foo')).length).toStrictEqual(0);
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

        const inspector = new SqliteInspector(db);
        expect((await inspector.getRawTable('bar')).sql).toMatch(t.test);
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
          'foo_id',
          new Relation({
            collection: 'foo',
            field: 'id',
          }),
        );
      });

      const inspector = new SqliteInspector(db);
      const [fk] = await inspector.getRawForeignKeys('bar');
      expect(fk.from).toStrictEqual('foo_id');
      expect(fk.table).toStrictEqual('foo');
      expect(fk.to).toStrictEqual('id');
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
