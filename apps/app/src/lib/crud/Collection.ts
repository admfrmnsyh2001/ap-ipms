import { detectLabel } from './detect.js';
import { lazy } from '@lib/router/routes/lazy.js';
import type { ListConfig, ListField } from '@lib/crud/CrudList.js';
import type { RouteFn } from '@lib/router/Router.js';
import type { FormConfig, FormField } from './CrudForm.js';
import type { Dao } from './Dao.js';

interface Field {
  name: string;
  type: string;
}

interface RouteConfig {
  route: RouteFn;
}

type ListRouteConfig = RouteConfig & ListConfig;
type FormRouteConfig = RouteConfig & FormConfig;

type ListOpts = Partial<ListRouteConfig> | RouteFn | false;
type FormOpts = Partial<FormConfig> | RouteFn | false;

export interface CollectionOpts {
  name: string;
  label?: string;
  list?: ListOpts;
  add?: FormOpts;
  edit?: FormOpts;
}

const DEFAULT_LIST_ROUTE = lazy(() => import('@lib/crud/CrudList.js'));
const DEFAULT_FORM_ROUTE = lazy(() => import('@lib/crud/CrudForm.js'));

export class Collection {
  readonly name: string;
  readonly label: string;

  private _fields?: Field[];

  constructor(
    private opts: CollectionOpts,
    private dao?: Dao,
  ) {
    this.name = opts.name;
    this.label = detectLabel(opts);
  }

  private async getFields(): Promise<Field[]> {
    if (this._fields) {
      return this._fields;
    }

    if (!this.dao) {
      throw new Error('cannot detect collection field, no dao');
    }

    const result = await this.dao.search(this.name);
    const row = result.items[0];
    this._fields = Object.entries(row).map(([name, value]) => {
      const type = typeof value === 'number' ? 'number' : 'string';
      return {
        name,
        type,
      };
    });

    return this._fields;
  }

  hasList(): boolean {
    return this.opts.list !== false;
  }

  private detectedListFields?: ListField[];
  private async detectListFields() {
    if (this.detectedListFields) {
      return this.detectedListFields;
    }

    this.detectedListFields = (await this.getFields()).map((field) => {
      return {
        name: field.name,
        label: detectLabel(field),
        width: field.type === 'number' ? 80 : 160,
        align: field.type === 'number' ? 'end' : 'start',
      };
    });

    console.warn('detected list fields', this.name, JSON.stringify(this.detectedListFields, null, 2));

    return this.detectedListFields;
  }

  async getListConfig(): Promise<ListRouteConfig> {
    const config = this.opts.list as ListRouteConfig | undefined;
    const fields = config?.fields ?? (await this.detectListFields());

    return {
      route: DEFAULT_LIST_ROUTE,
      title: `List of ${this.label}`,
      canAdd: true,
      canEdit: true,
      canRemove: false,
      ...config,
      fields,
    };
  }

  hasAdd() {
    return this.opts.add !== false;
  }

  private detectedFormFields?: FormField[];
  private async detectFormFields() {
    if (this.detectedFormFields) {
      return this.detectedFormFields;
    }

    this.detectedFormFields = (await this.getFields()).map((field) => {
      return {
        ...field,
        label: detectLabel(field),
      };
    });

    console.warn('detected form fields', this.name, JSON.stringify(this.detectedFormFields, null, 2));

    return this.detectedFormFields;
  }

  async getAddConfig(): Promise<FormRouteConfig> {
    const config = this.opts.add as FormConfig | undefined;
    const fields = config?.fields ?? (await this.detectFormFields());

    return {
      route: DEFAULT_FORM_ROUTE,
      kind: 'add',
      title: `Add ${this.label}`,
      ...config,
      fields,
    };
  }

  hasEdit() {
    return this.opts.edit !== false;
  }

  async getEditConfig(): Promise<FormRouteConfig> {
    const config = this.opts.add as FormConfig | undefined;
    const fields = config?.fields ?? (await this.detectFormFields());

    return {
      route: DEFAULT_FORM_ROUTE,
      kind: 'edit',
      title: `Edit ${this.label}`,
      ...config,
      fields,
    };
  }
}
