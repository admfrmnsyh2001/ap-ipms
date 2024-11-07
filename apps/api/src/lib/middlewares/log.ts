import type { Middleware } from 'koa';
import debugModule from 'debug';

const debug = debugModule('api:log');
debug.enabled = true;

export function log(): Middleware {
  return async (ctx, next) => {
    const startTime = new Date();
    try {
      await next();
    } finally {
      const delta = new Date().getTime() - startTime.getTime();
      debug(ctx.status, ctx.method, ctx.url, `${delta}ms`);
    }
  };
}
