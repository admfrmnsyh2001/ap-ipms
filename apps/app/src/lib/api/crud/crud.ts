import type { Middleware, Router } from '@lib/router/Router.js';
import type { Api } from '../Api.js';
import { Schema } from '@roh/schema';
import { readSchema } from '../readSchema.js';
import { element } from '@lib/router/routes/element.js';

export interface ApiCrudOpts {
  api: Api;
  basePath?: string;
  collections?: string[];
}

export function apiCrud({ api, basePath = '/', collections }: ApiCrudOpts): Middleware {
  let initialized = false;

  const createPath = (path: string) => (basePath === '/' ? path : basePath + path);

  const initialize = async (router: Router) => {
    const schemaInfo = await api.request(readSchema());
    const schema = new Schema(schemaInfo);

    collections = collections ?? schema.collectionNames;

    for (const collection of collections) {
      const opts = {
        collection,
        api,
        schema,
      };

      router.route(
        createPath(`/${collection}`),
        element('apicrud-list', () => import('./CrudList.js'), opts),
      );

      router.route(
        createPath(`/${collection}/:key/edit`),
        element('apicrud-edit', () => import('./CrudEdit.js'), opts),
      );

      router.route(
        createPath(`/${collection}/-/add`),
        element('apicrud-add', () => import('./CrudAdd.js'), opts),
      );
    }
  };

  return async (ctx, next) => {
    if (!initialized) {
      await initialize(ctx.router);
      initialized = true;
    }
    await next();
  };
}
