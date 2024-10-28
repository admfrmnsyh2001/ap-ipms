import { describe, it, expect } from 'vitest';
import { SchemaIndex } from './SchemaIndex.js';

describe('SchemaIndex', () => {
  describe('#name', () => {
    it('return concatenated sorted fields', () => {
      expect(new SchemaIndex({ fields: ['foo', 'bar'] }).hashCode).toStrictEqual('i_bar_foo');
      expect(new SchemaIndex({ unique: true, fields: ['foo', 'bar'] }).hashCode).toStrictEqual('u_bar_foo');
    });
  });
});
