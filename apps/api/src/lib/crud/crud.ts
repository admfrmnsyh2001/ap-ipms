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
    const item = await service.read(ctx.params.collection, ctx.params.key);
    ctx.status = 200;
    ctx.body = item;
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
function toQuery(arg: any): Query | undefined {
  if (Object.keys(arg).length === 0) {
    return undefined;
  }

  const result: Query = {};
  if (arg._fields) {
    result.fields = arg._fields.split(',');
  }

  if (arg._search) {
    result.search = arg._search;
  }

  if (arg._filter) {
    throw new Error('unimplemented filter');
  }

  if (arg._offset) {
    result.offset = Number(arg._offset);
  }

  if (arg._limit) {
    result.limit = Number(arg._limit);
  }

  if (arg._sort) {
    result.sort = arg._sort.split(',');
  }

  return result;
}
