import { describe, it, expect } from 'vitest';
import { Schema } from './Schema.js';
import { Collection } from './Collection.js';

describe('Schema', () => {
  describe('#collection()', () => {
    it('it return collection', () => {
      const schema = new Schema({
        collections: [{ name: 'foo', fields: [{ name: 'id', type: 'integer' }] }],
      });

      expect(schema.collection('foo')).instanceOf(Collection);
      expect(() => schema.collection('bar')).throw(/^collection not found/);
    });
  });

  describe('#diff()', () => {
    it('add and remove collection', () => {
      const schema1 = new Schema({
        collections: [
          { name: 'foo', fields: [{ name: 'id', type: 'integer' }] },
          { name: 'bar', fields: [{ name: 'id', type: 'integer' }] },
        ],
      });

      const schema2 = new Schema({
        collections: [
          { name: 'foo', fields: [{ name: 'id', type: 'integer' }] },
          { name: 'baz', fields: [{ name: 'id', type: 'integer' }] },
        ],
      });

      const diffs = schema1.diff(schema2);
      expect(diffs.length).toStrictEqual(2);
      expect(diffs[0].type).toStrictEqual('RemoveCollection');
      expect(diffs[1].type).toStrictEqual('AddCollection');
    });

    it('add and remove field and index', () => {
      const schema1 = new Schema({
        collections: [
          {
            name: 'foo',
            fields: [
              { name: 'id', type: 'string' },
              { name: 'code', type: 'string' },
            ],
            indexes: [{ unique: true, fields: ['code'] }],
          },
        ],
      });

      const schema2 = new Schema({
        collections: [
          {
            name: 'foo',
            fields: [
              { name: 'id', type: 'string' },
              { name: 'name', type: 'string' },
            ],
            indexes: [{ fields: ['name'] }],
          },
        ],
      });

      const diffs = schema1.diff(schema2);
      expect(diffs.length).toStrictEqual(4);
      expect(diffs[0].type).toStrictEqual('RemoveField');
      expect(diffs[1].type).toStrictEqual('AddField');
      expect(diffs[2].type).toStrictEqual('RemoveIndex');
      expect(diffs[3].type).toStrictEqual('AddIndex');
    });
  });

  it('alter field', () => {
    const schema1 = new Schema({
      collections: [
        {
          name: 'foo',
          fields: [{ name: 'id', type: 'integer' }],
        },
      ],
    });

    const schema2 = new Schema({
      collections: [
        {
          name: 'foo',
          fields: [{ name: 'id', type: 'string' }],
        },
      ],
    });

    const diffs = schema1.diff(schema2);
    expect(diffs.length).toStrictEqual(1);
    expect(diffs[0].type).toStrictEqual('AlterField');
  });
});
