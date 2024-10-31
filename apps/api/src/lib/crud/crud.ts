import type { Middleware } from 'koa';
import Router from 'koa-tree-router';
import type { CrudManager } from './CrudManager.js';
import { parseBody } from './parseBody.js';

export interface CrudOpts {
  crudManager: CrudManager;
  basePath?: string;
}

export function crud({ crudManager, basePath = '/api' }: CrudOpts): Middleware {
  const router = new Router();
  const group = router.newGroup(basePath);

  group.get('/:collection', async (ctx) => {
    const repository = crudManager.getRepository(ctx.params.collection);
    const entities = await repository.search();

    ctx.body = entities;
  });

  group.post('/:collection', async (ctx) => {
    const repository = crudManager.getRepository(ctx.params.collection);
    const mapper = crudManager.getMapper(ctx.params.collection);

    const body = await parseBody(ctx);
    const entity = mapper.fromDto(body);

    await repository.add(entity);

    ctx.status = 201;
  });

  group.get('/:collection/:pk', async (ctx) => {
    const repository = crudManager.getRepository(ctx.params.collection);
    const entity = await repository.get(ctx.params.pk);

    ctx.body = entity;
  });

  group.patch('/:collection/:pk', async (ctx) => {
    const repository = crudManager.getRepository(ctx.params.collection);
    const mapper = crudManager.getMapper(ctx.params.collection);

    const entity = await repository.get(ctx.params.pk);

    const body = await parseBody(ctx);
    mapper.patch(entity, body);

    await repository.update(entity);

    ctx.body = entity;
  });

  group.delete('/:collection/:pk', async (ctx) => {
    const repository = crudManager.getRepository(ctx.params.collection);
    const entity = await repository.get(ctx.params.pk);

    await repository.remove(entity);

    ctx.body = entity;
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
