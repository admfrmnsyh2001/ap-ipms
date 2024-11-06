import type { Field, Schema } from '@roh/schema';
import { t } from '@stores/i18n.js';

export interface ListFieldOpts {
  label?: string;
  width?: number;
  align?: string;
}

export interface ListConfigOpts {
  fields?: Record<string, ListFieldOpts>;
}

interface ListField {
  name: string;
  label: string;
  width: number;
  align: string;
}

export class ListConfig {
  readonly fields: ListField[] = [];

  constructor(collectionName: string, schema: Schema, opts?: ListConfigOpts) {
    const collection = schema.collection(collectionName);
    const fieldNames = opts?.fields ? Object.keys(opts.fields) : collection.fieldNames;
    this.fields = fieldNames.map((name) => {
      const field = collection.field(name);
      const fieldOpts = opts?.fields?.[name];
      return {
        name,
        label: fieldOpts?.label ?? t('$token', name),
        width: fieldOpts?.width ?? 160,
        align: fieldOpts?.align ?? detectAlign(field),
      };
    });
  }
}

function detectAlign(field: Field) {
  if (['integer', 'float'].includes(field.type)) {
    return 'end';
  }

  return 'start';
}
