import type { Schema } from '@roh/schema';
import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { type FormField, formFields } from './FormField.js';

export interface FormConfigOpts {
  fields?: string[];
}

export class FormConfig {
  readonly fields: FormField[];

  constructor(collectionName: string, schema: Schema, opts?: FormConfigOpts) {
    const collection = schema.collection(collectionName);
    const fieldNames = opts?.fields ?? collection.fieldNames;

    this.fields = fieldNames.map((name) => {
      const field = collection.field(name);
      const type = field.private ? 'secret' : field.type;

      if (field.name === 'role') {
        console.log(field);
      }

      return formFields.create(type, {
        name: field.name,
        label: t('$token', field.name),
        required: field.required,
      });
    });
  }

  renderLayout(): unknown {
    return this.fields.map(
      (field) => html`
        <div class="mb-3 row">
          <div class="col">
            ${field.render()}
          </div>
        </div>
      `,
    );
  }
}
