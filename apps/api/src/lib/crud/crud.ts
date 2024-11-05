import type { Middleware } from 'koa';
import Router from 'koa-tree-router';
import type { CrudService } from './CrudService.js';
import { parseBody } from './parseBody.js';
import type { Query } from './Query.js';

export function crud(service: CrudService, basePath = '/items'): Middleware {
  const router = new Router();

  router.get(basePath, (ctx) => {
    ctx.status = 200;
    ctx.body = service.schema.toJSON();
  });

  const group = router.newGroup(basePath);

  group.use(async (ctx, next) => {
    service.assertCollection(ctx.params.collection);

    await next();
  });

  group.get('/:collection', async (ctx) => {
    const rows = await service.search(ctx.params.collection, toQuery(ctx.query));
    ctx.status = 200;
    ctx.body = rows;
  });

  group.post('/:collection', async (ctx) => {
    const body = await parseBody(ctx);
    await service.create(ctx.params.collection, body);
    ctx.status = 201;
    ctx.body = {};
  });

  group.get('/:collection/:key', async (ctx) => {
    const row = await service.read(ctx.params.collection, ctx.params.key);
    ctx.status = 200;
    ctx.body = row;
  });

  group.patch('/:collection/:key', async (ctx) => {
    const body = await parseBody(ctx);
    await service.update(ctx.params.collection, ctx.params.key, body);
    ctx.status = 200;
    ctx.body = {};
  });

  group.delete('/:collection/:key', async (ctx) => {
    await service.delete(ctx.params.collection, ctx.params.key);
    ctx.status = 200;
    ctx.body = {};
  });

  const fn = router.routes();

  return async (ctx, next) => {
    await next();

    if (!ctx.url.startsWith(basePath)) {
      return;
    }

    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    await fn(ctx as any, () => Promise.resolve());
  };
}

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
function toQuery(arg: Record<string, any>): Query | undefined {
  if (Object.keys(arg).length === 0) {
    return;
  }

  const result: Query = {};
  if (arg._search) {
    result.search = arg._search;
  }
  return result;
}
