import type { Middleware, RouteFn, Router } from '@lib/router/Router.js';
import type { Dao } from './Dao.js';
import type { CrudListConfig, CrudListField } from './CrudList.js';
import type { CrudFormConfig, CrudFormField } from './CrudForm.js';
import { lazy } from '@lib/router/routes/lazy.js';
import { detectLabel } from './detect.js';

interface CrudPage extends HTMLElement {
  collection: string;
  dao: Dao;
  config: CrudListConfig | CrudFormConfig;
}

export interface Relation {
  collection: string;
  field: string;
}

export interface SchemaField {
  name: string;
  type: string;
  required: boolean;
  primary?: boolean;
  auto?: string;
  private?: boolean;
  relation?: Relation;
}

interface ListConfig {
  title?: string;
  canAdd?: boolean;
  canEdit?: boolean;
  canRemove?: boolean;
  fields?: CrudListField[];
}

export interface CollectionConfig {
  name: string;
  label?: string;
  fields?: SchemaField[];
  list?: ListConfig | RouteFn;
  add?: CrudFormConfig | RouteFn;
  edit?: CrudFormConfig | RouteFn;
}

export interface CrudOpts {
  dao: Dao;
  basePath?: string;
  collections: CollectionConfig[];
}

const DEFAULT_LIST_ROUTE = lazy(() => import('@lib/crud/CrudList.js'));
const DEFAULT_FORM_ROUTE = lazy(() => import('@lib/crud/CrudForm.js'));

export class Crud {
  private dao: Dao;
  private basePath?: string;
  private collections: CollectionConfig[];
  private routeRegistered = false;

  constructor(opts: CrudOpts) {
    this.dao = opts.dao;
    this.basePath = opts.basePath ?? '/';
    this.collections = opts.collections;
  }

  private async registerRoutes(router: Router) {
    for (const collection of this.collections) {
      router.route(this.createPath(`/${collection.name}`), this.createListRoute(collection));
      router.route(this.createPath(`/${collection.name}/-/add`), this.createFormRoute('add', collection));
      router.route(this.createPath(`/${collection.name}/:key/edit`), this.createFormRoute('edit', collection));
    }
  }

  private async getFields(collection: CollectionConfig): Promise<SchemaField[]> {
    if (collection.fields) {
      return collection.fields;
    }

    const colSchema = await this.dao.inspect(collection.name);
    return colSchema.fields;
  }

  private createListRoute(collection: CollectionConfig): RouteFn {
    const listFields = async (config?: ListConfig): Promise<CrudListField[]> => {
      if (config?.fields) {
        return config.fields;
      }

      const result: CrudListField[] = [];
      const fields = await this.getFields(collection);

      function isNumber(type: string): boolean {
        return ['integer'].includes(type);
      }

      for (const field of fields) {
        if (field.auto || field.private) {
          continue;
        }

        const width = isNumber(field.type) ? 80 : 160;
        const align = isNumber(field.type) ? 'end' : 'start';
        result.push({
          name: field.name,
          label: detectLabel(field),
          width,
          align,
        });
      }

      return result;
    };

    return async (ctx) => {
      if (typeof collection.list === 'function') {
        const el = collection.list(ctx) as CrudPage;
        el.collection = collection.name;
        el.dao = this.dao;
        return el;
      }

      const el = (await DEFAULT_LIST_ROUTE(ctx)) as CrudPage;
      el.collection = collection.name;
      el.dao = this.dao;

      el.config = {
        title: `${detectLabel(collection)} List`,
        canAdd: true,
        canEdit: true,
        canRemove: false,
        ...collection.list,
        fields: await listFields(collection.list),
      };
      return el;
    };
  }
  private createFormRoute(kind: 'add' | 'edit', collection: CollectionConfig): RouteFn {
    const formFields = async (config?: CrudFormConfig) => {
      if (config?.fields) {
        return config.fields;
      }

      const result: CrudFormField[] = [];
      const fields = await this.getFields(collection);

      for (const field of fields) {
        if (field.private) {
          continue;
        }

        const type = ['integer'].includes(field.type) ? 'number' : 'string';

        const disabled = !!field.auto || (field.primary && kind === 'edit');

        result.push({
          name: field.name,
          type,
          label: detectLabel(field),
          required: field.required && !field.auto,
          disabled,
          relation: field.relation,
        });
      }

      return result;
    };

    return async (ctx) => {
      if (typeof collection.add === 'function') {
        const el = collection.add(ctx) as CrudPage;
        el.collection = collection.name;
        el.dao = this.dao;
        return el;
      }

      const el = (await DEFAULT_FORM_ROUTE(ctx)) as CrudPage;
      el.collection = collection.name;
      el.dao = this.dao;

      el.config = {
        kind,
        title: `${kind === 'add' ? 'Add' : 'Edit'} ${detectLabel(collection)}`,
        ...collection.list,
        fields: await formFields(collection.add),
      };
      return el;
    };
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
