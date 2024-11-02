import { t } from '@stores/i18n.js';
import type { Api } from '../Api.js';
import type { Field, Schema } from '@roh/schema';
import { BaseForm } from '@lib/fw/BaseForm.js';
import { html } from 'lit';
import '@lib/fields/TextField.js';

export abstract class CrudForm<T extends object = Record<string, unknown>> extends BaseForm<T> {
  protected collection = '';
  protected api!: Api;
  protected schema!: Schema;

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
