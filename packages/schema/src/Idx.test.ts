import { describe, it, expect } from 'vitest';
import { Idx } from './Idx.js';

describe('Idx', () => {
  describe('#name', () => {
    it('return concatenated sorted fields', () => {
      expect(new Idx({ fields: ['foo', 'bar'] }).hashCode).toStrictEqual('i_bar_foo');
      expect(new Idx({ unique: true, fields: ['foo', 'bar'] }).hashCode).toStrictEqual('u_bar_foo');
    });
  });
});
