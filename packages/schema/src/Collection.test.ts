import { describe, it, expect } from 'vitest';
import { Collection } from './Collection.js';
import { Field } from './Field.js';

describe('Collection', () => {
  describe('#field()', () => {
    it('return field', () => {
      const collection = new Collection({
        name: 'foo',
        fields: [{ name: 'id', type: 'integer' }],
      });

      expect(collection.field('id')).instanceOf(Field);
    });
  });
});
