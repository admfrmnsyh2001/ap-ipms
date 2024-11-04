import type { Middleware, Router } from '@lib/router/Router.js';
import { element } from '@lib/router/routes/element.js';
import type { Dao } from './Dao.js';

export interface CrudOpts {
  dao: Dao;
  basePath?: string;
  collections?: string[];
}

export class Crud {
  private dao: Dao;
  private basePath?: string;
  private collections?: string[];
  private routeRegistered = false;

  constructor(opts: CrudOpts) {
    this.dao = opts.dao;
    this.basePath = opts.basePath ?? '/';
    this.collections = opts.collections;
  }

  private async registerRoutes(router: Router) {
    const schema = await this.dao.schema();

    const collections = this.collections ?? schema.collectionNames;

    for (const collection of collections) {
      const opts = {
        collection,
        dao: this.dao,
        schema,
      };

      router.route(
        this.createPath(`/${collection}`),
        element('crud-list', () => import('./CrudList.js'), opts),
      );

      router.route(
        this.createPath(`/${collection}/:key/edit`),
        element('crud-edit', () => import('./CrudEdit.js'), opts),
      );

      router.route(
        this.createPath(`/${collection}/-/add`),
        element('crud-add', () => import('./CrudAdd.js'), opts),
      );
    }
  }

  createPath(path: string) {
    return this.basePath === '/' ? path : this.basePath + path;
  }

  middleware(): Middleware {
    return async (ctx, next) => {
      if (!this.routeRegistered) {
        await this.registerRoutes(ctx.router);
        this.routeRegistered = true;
      }
      await next();
    };
  }
}
