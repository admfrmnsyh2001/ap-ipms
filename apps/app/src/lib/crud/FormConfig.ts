import type { Schema } from '@roh/schema';
import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { type FormField, formFields } from './FormField.js';
import type { Dao } from './Dao.js';

export interface FormConfigOpts {
  fields?: string[];
  label?: Record<string, string>;
  required?: Record<string, boolean>;
}

export class FormConfig {
  readonly fields: FormField[];

  constructor(collectionName: string, schema: Schema, dao: Dao, opts?: FormConfigOpts) {
    const collection = schema.collection(collectionName);
    const fieldNames = opts?.fields ?? collection.fieldNames;

    this.fields = fieldNames.map((name) => {
      const field = collection.field(name);

      const label = opts?.label?.[name] ?? t('$token', name);
      const required = opts?.required?.[name] ?? field.required;

      if (field.relation) {
        const relation = field.relation;

        return formFields.create('select', {
          name,
          label,
          required,
          createOptions: async () => {
            const labelKey = schema.collection(relation.collection).fieldNames[1];
            const options: Record<string, string> = {
              '': '--',
            };

            const result = await dao.search(relation.collection);
            for (const item of result.items) {
              const name = `${item[relation.field]}`;
              const label = `${item[labelKey]}`;
              options[name] = label;
            }

            return options;
          },
        });
      }

      const type = field.private ? 'secret' : field.type;

      return formFields.create(type, {
        name,
        label,
        required,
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
