import type { Middleware } from 'koa';
import { NotFoundError } from './NotFoundError.js';
import { DomainError } from '../fw/DomainError.js';

export function errorHandler(): Middleware {
  return async (ctx, next) => {
    try {
      await next();
      if (ctx.status === 404 && !ctx.body) {
        throw new NotFoundError();
      }
    } catch (th) {
      const err = th instanceof Error ? th : new Error(`${th}`);

      ctx.body = {
        message: err.message,
      };

      if (err instanceof NotFoundError) {
        ctx.status = 404;
        return;
      }

      if (err instanceof DomainError) {
        ctx.status = 400;
        return;
      }

      console.error('unknown err:', err);
      ctx.status = 500;
    }
  };
}
