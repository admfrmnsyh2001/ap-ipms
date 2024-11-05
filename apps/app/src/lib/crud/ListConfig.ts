import type { Field, Schema } from '@roh/schema';
import { t } from '@stores/i18n.js';

export interface ListConfigOpts {
  fields?: string[];
  labels?: Record<string, string>;
  widths?: Record<string, number>;
  aligns?: Record<string, string>;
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
    const fieldNames = opts?.fields ?? collection.fieldNames;
    this.fields = fieldNames.map((name) => {
      const field = collection.field(name);
      return {
        name,
        label: opts?.labels?.[name] ?? t('$token', name),
        width: opts?.widths?.[name] ?? 160,
        align: opts?.aligns?.[name] ?? detectAlign(field),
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
