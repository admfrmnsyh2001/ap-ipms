import { t } from '@stores/i18n.js';
import type { Field, Schema } from '@roh/schema';
import { BaseForm } from '@lib/fw/BaseForm.js';
import { html } from 'lit';
import type { Item } from './Item.js';
import type { Dao } from './Dao.js';

export abstract class CrudForm extends BaseForm<Item> {
  protected collection = '';
  protected dao!: Dao;
  protected schema!: Schema;

  async routeCallback(): Promise<void> {
    await import('@lib/fields/TextField.js');
  }

  protected renderLayout(): unknown {
    const collection = this.schema.collection(this.collection);
    const fields = collection.fieldNames.map((name) => collection.field(name));

    return fields.map((field) => this.renderField(field));
  }

  private renderField(field: Field): unknown {
    return html`
      <div class="mb-3 row">
        <div class="col">
          <f-text-field
            name=${field.name}
            label=${t('$token', field.name)}
            ?required=${field.required && !field.auto}
          ></f-text-field>
        </div>
      </div>
    `;
  }
}
