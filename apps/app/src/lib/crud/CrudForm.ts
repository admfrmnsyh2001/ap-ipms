import { customElement } from 'lit/decorators.js';
import type { Item } from './Item.js';
import { BaseForm } from '@lib/fw/BaseForm.js';
import { html } from 'lit';
import type { Collection } from './Collection.js';
import type { Dao } from './Dao.js';
import '@lib/fields/TextField.js';
import '@lib/fields/NumberField.js';

export interface FormField {
  type: string;
  name: string;
  label: string;
}

export interface FormConfig {
  kind: 'add' | 'edit';
  title: string;
  fields: FormField[];
}

@customElement('crud-form')
export class CrudForm extends BaseForm<Item> {
  protected dao!: Dao;
  protected collection!: Collection;
  protected config!: FormConfig;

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

  private renderField(field: FormField) {
    switch (field.type) {
      case 'string':
        return html`
          <f-text-field
            name=${field.name}
            label=${field.label}
          ></f-text-field>
        `;

      case 'number':
        return html`
          <f-number-field
            name=${field.name}
            label=${field.label}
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

    const item = await this.dao.read(this.collection.name, this.router.ctx.params.key);
    return item;
  }

  protected async submit(item: Item): Promise<Record<string, string>> {
    if (this.config.kind === 'add') {
      await this.dao.create(this.collection.name, item);
      return {};
    }

    await this.dao.update(this.collection.name, this.router.ctx.params.key, item);
    return {};
  }
}
