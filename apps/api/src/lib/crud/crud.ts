import type { Middleware } from 'koa';
import Router from 'koa-tree-router';
import type { CrudService } from './CrudService.js';
import { parseBody } from './parseBody.js';

export function crud(crudService: CrudService, basePath = '/api'): Middleware {
  const router = new Router();
  const group = router.newGroup(basePath);

  group.use(async (ctx, next) => {
    crudService.assertCollection(ctx.params.collection);

    await next();
  });

  group.get('/:collection', async (ctx) => {
    const rows = await crudService.search(ctx.params.collection);
    ctx.status = 200;
    ctx.body = rows;
  });

  group.post('/:collection', async (ctx) => {
    const body = await parseBody(ctx);
    await crudService.create(ctx.params.collection, body);
    ctx.status = 201;
    ctx.body = {};
  });

  group.get('/:collection/:key', async (ctx) => {
    const row = await crudService.read(ctx.params.collection, ctx.params.key);
    ctx.status = 200;
    ctx.body = row;
  });

  group.patch('/:collection/:key', async (ctx) => {
    const body = await parseBody(ctx);
    await crudService.update(ctx.params.collection, ctx.params.key, body);
    ctx.status = 200;
    ctx.body = {};
  });

  group.delete('/:collection/:key', async (ctx) => {
    await crudService.delete(ctx.params.collection, ctx.params.key);
    ctx.status = 200;
    ctx.body = {};
  });

  const routes = router.routes();

  return async (ctx, next) => {
    await next();

    if (!ctx.url.startsWith(basePath)) {
      return;
    }

    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    await routes(ctx as any, () => Promise.resolve());
  };
}
