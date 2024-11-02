import { customElement } from 'lit/decorators.js';
import { html } from 'lit';
import type { Schema, SchemaField } from './Schema.js';
import '@lib/fields/TextField.js';
import '@lib/fields/TextareaField.js';
import { t } from '@stores/i18n.js';
import { DirectusEdit } from './DirectusEdit.js';

@customElement('fw-directus-crud-edit')
export class DirectusCrudEdit extends DirectusEdit {
  private readonly schema!: Schema;

  protected renderLayout(): unknown {
    return this.schema.fields.map((field) => this.renderField(field));
  }

  protected renderField(field: SchemaField): unknown {
    if (field.hidden) {
      return;
    }

    if (field.type === 'text') {
      return html`
        <div class="mb-3 row">
          <div class="col">
            <f-textarea-field
              name=${field.name}
              label=${t('$token', field.name)}
              ?required=${field.required}
            ></f-textarea-field>
          </div>
        </div>
      `;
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
