import { DomainError } from '@lib/fw/DomainError.js';
import parse from 'co-body';

export async function parseBody(ctx: parse.Context) {
  try {
    const result = await parse.json(ctx);
    return result;
  } catch {
    throw new DomainError('parse err');
  }
}
