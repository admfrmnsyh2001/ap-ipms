import { customElement } from 'lit/decorators.js';
import { DirectusAdd } from './DirectusAdd.js';
import { html } from 'lit';
import type { Schema, SchemaField } from './Schema.js';
import '@lib/fields/TextField.js';
import { t } from '@stores/i18n.js';

@customElement('fw-directus-crud-add')
export class DirectusCrudAdd extends DirectusAdd {
  private readonly schema!: Schema;

  protected renderLayout(): unknown {
    return this.schema.fields.map((field) => this.renderField(field));
  }

  protected renderField(field: SchemaField): unknown {
    if (field.hidden) {
      return;
    }

    // console.log(field.reference)

    return html`
      <div class="mb-3 row">
        <div class="col">
          <f-text-field
            name=${field.name}
            label=${t('$token', field.name)}
            ?required=${field.required}
          ></f-text-field>
        </div>
      </div>
    `;
  }
}
