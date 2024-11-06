import type { Schema } from '@roh/schema';
import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { type FormField, formFields } from './FormField.js';
import type { Dao } from './Dao.js';

interface FormFieldOpts {
  label?: string;
  required?: boolean;
  props?: Record<string, unknown>;
}

export interface FormConfigOpts {
  fields?: Record<string, FormFieldOpts>;
}

export class FormConfig {
  readonly fields: FormField[];

  constructor(collectionName: string, schema: Schema, dao: Dao, opts?: FormConfigOpts) {
    const collection = schema.collection(collectionName);
    const fieldNames = opts?.fields ? Object.keys(opts.fields) : collection.fieldNames;

    this.fields = fieldNames.map((name) => {
      const field = collection.field(name);
      const fieldConfig = opts?.fields?.[name];

      const label = fieldConfig?.label ?? t('$token', name);
      const required = fieldConfig?.required ?? field.required;

      if (field.relation) {
        const relation = field.relation;
        const labelKey = schema.collection(relation.collection).fieldNames[1];

        return formFields.create('select', {
          name,
          label,
          required,
          props: {
            createOptions: async () => {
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
          },
        });
      }

      const type = field.private ? 'secret' : field.type;

      return formFields.create(type, {
        name,
        label,
        required,
        props: fieldConfig?.props,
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
