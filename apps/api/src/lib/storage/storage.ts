import type { Middleware } from 'koa';
import type { StorageService } from './StorageService.js';
import Router from 'koa-tree-router';

export function storage(service: StorageService, basePath = '/storage'): Middleware {
  const router = new Router();
  const group = router.newGroup(basePath);

  group.post('/upload', async (ctx) => {
    // console.log(ctx);
  });

  const routes = router.routes();

  return async (ctx, next) => {
    if (!ctx.url.startsWith(basePath)) {
      return next();
    }

    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    await routes(ctx as any, next);
  };
}
