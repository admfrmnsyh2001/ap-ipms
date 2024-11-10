import type { Field, Schema } from '@roh/schema';
import { t } from '@stores/i18n.js';

export interface ListFieldOpts {
  label?: string;
  width?: number;
  align?: string;
}

export interface ListConfigOpts {
  fields?: Record<string, ListFieldOpts>;
  limit?: number;
  sort?: string[];
}

interface ListField {
  name: string;
  label: string;
  width: number;
  align: string;
}

export class ListConfig {
  readonly fields: ListField[] = [];
  readonly limit?: number;
  readonly sort?: string[];

  constructor(collectionName: string, schema: Schema, opts?: ListConfigOpts) {
    const collection = schema.collection(collectionName);
    const fieldNames = opts?.fields ? Object.keys(opts.fields) : collection.fieldNames;

    this.fields = fieldNames.map((name) => {
      const segments = name.split('.');
      let field = collection.field(segments[0]);
      if (segments.length !== 1) {
        if (!field.relation) {
          throw new Error('invalid field relation');
        }

        field = schema.collection(field.relation.collection).field(segments[1]);
      }
      const fieldOpts = opts?.fields?.[name];
      return {
        name,
        label: fieldOpts?.label ?? t('$token', name),
        width: fieldOpts?.width ?? 160,
        align: fieldOpts?.align ?? detectAlign(field),
      };
    });

    this.limit = opts?.limit;
    this.sort = opts?.sort;
  }
}

function detectAlign(field: Field) {
  if (['integer', 'float'].includes(field.type)) {
    return 'end';
  }

  return 'start';
}
