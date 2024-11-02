import { describe, it, expect } from 'vitest';
import { Relation, type RelationConstraint } from './Relation.js';

describe('Relation', () => {
  describe('#hashCode', () => {
    it('generate', () => {
      const tests: [string, string, RelationConstraint | undefined, RelationConstraint | undefined, string][] = [
        ['foo', 'id', undefined, undefined, 'foo.id.no-action.no-action'],
        ['bar', 'code', 'cascade', 'restrict', 'bar.code.cascade.restrict'],
      ];

      for (const t of tests) {
        const relation = new Relation({
          collection: t[0],
          field: t[1],
          onDelete: t[2],
          onUpdate: t[3],
        });
        expect(relation.hashCode).toStrictEqual(t[4]);
      }
    });
  });
});
