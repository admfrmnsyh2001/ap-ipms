import type { Middleware, Router } from '@lib/router/Router.js';
import { element } from '@lib/router/routes/element.js';
import type { Dao } from './Dao.js';
import { type ListConfigOpts, ListConfig } from './ListConfig.js';
import { t } from '@stores/i18n.js';
import { FormConfig, type FormConfigOpts } from './FormConfig.js';

export interface CollectionConfig {
  list?: ListConfigOpts;
  form?: FormConfigOpts;
  add?: FormConfigOpts;
  edit?: FormConfigOpts;
}

export type CrudConfig = {
  [name in string]: CollectionConfig;
};

export interface CrudOpts {
  dao: Dao;
  basePath?: string;
  collections?: string[];
  config?: CrudConfig;
}

export class Crud {
  private dao: Dao;
  private basePath?: string;
  private collections?: string[];
  private config?: CrudConfig;
  private routeRegistered = false;

  constructor(opts: CrudOpts) {
    this.dao = opts.dao;
    this.basePath = opts.basePath ?? '/';
    this.collections = opts.collections;
    this.config = opts.config;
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

      const collectionConfig = this.config?.[collection];
      const listConfig = new ListConfig(collection, schema, collectionConfig?.list);

      router.route(
        this.createPath(`/${collection}`),
        element('crud-list', () => import('./CrudList.js'), {
          ...opts,
          pageTitle: t('$token', collection),
          config: listConfig,
        }),
      );

      const editConfig = new FormConfig(collection, schema, this.dao, collectionConfig?.edit ?? collectionConfig?.form);

      router.route(
        this.createPath(`/${collection}/:key/edit`),
        element('crud-edit', () => import('./CrudEdit.js'), {
          ...opts,
          pageTitle: t('Edit {}', t('$token', collection)),
          config: editConfig,
        }),
      );

      const addConfig = new FormConfig(collection, schema, this.dao, collectionConfig?.add ?? collectionConfig?.form);

      router.route(
        this.createPath(`/${collection}/-/add`),
        element('crud-add', () => import('./CrudAdd.js'), {
          ...opts,
          pageTitle: t('Add {}', t('$token', collection)),
          config: addConfig,
        }),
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
