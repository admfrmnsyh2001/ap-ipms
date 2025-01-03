import type { Middleware, Router } from '@lib/router/Router.js';
import type { Dao } from './Dao.js';
import { Collection, type CollectionOpts } from './Collection.js';
import type { ListConfig } from './CrudList.js';
import type { FormConfig } from './CrudForm.js';

interface CrudPage extends HTMLElement {
  kind: string;
  dao: Dao;
  collection: Collection;
  config: ListConfig | FormConfig;
}

export interface CrudOpts {
  dao: Dao;
  basePath?: string;
  collections: CollectionOpts[];
}

export class Crud {
  private dao: Dao;
  private basePath?: string;
  private collections: Collection[];
  private routeRegistered = false;

  constructor(opts: CrudOpts) {
    this.dao = opts.dao;
    this.basePath = opts.basePath ?? '/';
    this.collections = opts.collections.map((collectionOpts) => new Collection(collectionOpts, this.dao));
  }

  private async registerRoutes(router: Router) {
    for (const collection of this.collections) {
      if (collection.hasList()) {
        router.route(this.createPath(`/${collection.name}`), async (ctx) => {
          const config = await collection.getListConfig();
          const el = (await config.route(ctx)) as CrudPage;
          el.dao = this.dao;
          el.collection = collection;
          el.config = config;
          return el;
        });
      }

      if (collection.hasAdd()) {
        const config = await collection.getAddConfig();
        router.route(this.createPath(`/${collection.name}/-/add`), async (ctx) => {
          const el = (await config.route(ctx)) as CrudPage;
          el.dao = this.dao;
          el.collection = collection;
          el.config = config;
          return el;
        });
      }

      if (collection.hasEdit()) {
        const config = await collection.getEditConfig();
        router.route(this.createPath(`/${collection.name}/:key/edit`), async (ctx) => {
          const el = (await config.route(ctx)) as CrudPage;
          el.dao = this.dao;
          el.collection = collection;
          el.config = config;
          return el;
        });
      }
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
