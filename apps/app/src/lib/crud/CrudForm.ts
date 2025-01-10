import { customElement } from 'lit/decorators.js';
import type { Item } from './Item.js';
import { BaseForm } from '@lib/fw/BaseForm.js';
import { html } from 'lit';
import type { Dao } from './Dao.js';
import '@lib/fields/TextField.js';
import '@lib/fields/NumberField.js';
import '@lib/fields/LookupField.js';
import { detectLabel } from './detect.js';

export interface Relation {
  collection: string;
  field: string;
}

export interface CrudFormField {
  type: string;
  name: string;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  relation?: Relation;
}

export interface CrudFormConfig {
  kind: 'add' | 'edit';
  title: string;
  fields: CrudFormField[];
}

@customElement('crud-form')
export class CrudForm extends BaseForm<Item> {
  protected dao!: Dao;
  protected collection!: string;
  protected config!: CrudFormConfig;

  async routeCallback(): Promise<void> {
    this.pageTitle = this.config.title;
    await super.routeCallback();
  }

  protected renderLayout(): unknown {
    return this.config.fields.map((field) => {
      return html`
        <div class="mb-3 row">
          <div class="col">
            ${this.renderField(field)}
          </div>
        </div>
      `;
    });
  }

  private renderField(field: CrudFormField) {
    if (field.relation) {
      const relation = field.relation;
      const lookup = async (value: string) => {
        const result = await this.dao.search(relation.collection, {
          search: value,
        });
        return result.items;
      };

      return html`
        <f-lookup-field
          name=${field.name}
          label=${detectLabel(field)}
          ?required=${!!field.required}
          ?disabled=${!!field.disabled}
          .lookup=${lookup}
        ></f-lookup-field>
      `;
    }
    switch (field.type) {
      case 'string':
        return html`
          <f-text-field
            name=${field.name}
            label=${detectLabel(field)}
            ?required=${!!field.required}
            ?disabled=${!!field.disabled}
          ></f-text-field>
        `;

      case 'number':
        return html`
          <f-number-field
            name=${field.name}
            label=${detectLabel(field)}
            ?required=${!!field.required}
            ?disabled=${!!field.disabled}
          ></f-number-field>
        `;

      default:
        throw new Error(`unsuppoerted render field type: ${field.type}`);
    }
  }

  protected async load(): Promise<Item | undefined> {
    if (this.config.kind === 'add') {
      return undefined;
    }

    const item = await this.dao.read(this.collection, this.router.ctx.params.key);
    return item;
  }

  protected async submit(item: Item): Promise<Record<string, string>> {
    if (this.config.kind === 'add') {
      await this.dao.create(this.collection, item);
      return {};
    }

    await this.dao.update(this.collection, this.router.ctx.params.key, item);
    return {};
  }
}
