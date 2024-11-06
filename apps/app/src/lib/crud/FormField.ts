import { html } from 'lit';

export interface FormFieldOpts {
  name: string;
  label: string;
  required: boolean;
  props?: Record<string, unknown>;
}

export interface FormField {
  prepare?: () => Promise<unknown>;
  render: () => unknown;
}

type FormFieldFactory = (opts: FormFieldOpts) => FormField;

class FormFieldManager {
  private factories: Record<string, FormFieldFactory> = {};

  define(type: string, factory: FormFieldFactory) {
    this.factories[type] = factory;
  }

  create(type: string, opts: FormFieldOpts): FormField {
    const factory = this.factories[type];
    if (factory) {
      return factory(opts);
    }

    console.warn('undefined form field factory:', type);
    return this.factories.string(opts);
  }
}

export const formFields = new FormFieldManager();

formFields.define('string', (opts) => {
  return {
    prepare: () => import('@lib/fields/TextField.js'),
    render: () => {
      return html`
        <f-text-field
          name=${opts.name}
          label=${opts.label}
          ?required=${opts.required}
        ></f-text-field>
      `;
    },
  };
});

formFields.define('secret', (opts) => {
  return {
    prepare: () => import('@lib/fields/TextField.js'),
    render: () => {
      return html`
        <f-text-field
          type="password"
          name=${opts.name}
          label=${opts.label}
          ?required=${opts.required}
        ></f-text-field>
      `;
    },
  };
});

formFields.define('integer', (opts) => {
  return {
    prepare: () => import('@lib/fields/NumberField.js'),
    render: () => {
      return html`
        <f-number-field
          name=${opts.name}
          label=${opts.label}
          ?required=${opts.required}
        ></f-number-field>
      `;
    },
  };
});

formFields.define('lookup', (opts) => {
  return {
    prepare: () => import('@lib/fields/LookupField.js'),
    render: () => {
      return html`
        <f-lookup-field
          name=${opts.name}
          label=${opts.label}
          ?required=${opts.required}
          .lookup=${opts.props?.lookup}
        ></f-lookup-field>
      `;
    },
  };
});

formFields.define('select', (opts) => {
  return {
    prepare: () => import('@lib/fields/SelectField.js'),
    render: () => {
      return html`
        <f-select-field
          name=${opts.name}
          label=${opts.label}
          ?required=${opts.required}
          .createOptions=${opts.props?.createOptions}
        ></f-select-field>
      `;
    },
  };
});
