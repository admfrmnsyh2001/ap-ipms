import type { CrudFilterFn } from '../CrudService.js';
import argon2 from 'argon2';

export function hashPassword(field = 'password'): CrudFilterFn {
  return async (item) => {
    if (item[field] === undefined) {
      return item;
    }

    if (!item[field]) {
      throw new Error('undefined password');
    }

    item[field] = await argon2.hash(item[field]);
    return item;
  };
}
