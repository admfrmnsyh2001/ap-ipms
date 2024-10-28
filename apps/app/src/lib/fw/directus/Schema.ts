import { schemaSnapshot, type SchemaSnapshotOutput } from '@directus/sdk';
import type { DirectusRestClient } from './types.js';

export interface SchemaReference {
  collection: string;
  key: string;
  labelKey: string;
}

export interface SchemaField {
  name: string;
  type: string;
  hidden: boolean;
  required: boolean;
  reference?: SchemaReference;
}

export interface Schema {
  name: string;
  singleton: boolean;
  fields: SchemaField[];
}

let snapshot: SchemaSnapshotOutput;

export async function getSchema(client: DirectusRestClient, collection: string) {
  if (!snapshot) {
    snapshot = await client.request(schemaSnapshot());
    // console.log('snapshot', snapshot);
  }

  const schema: Schema = {
    name: collection,
    singleton: false,
    fields: [],
  };

  const snapshotCollection = snapshot.collections.find((snapshotCollection) => {
    return snapshotCollection.collection === collection;
  });
  if (!snapshotCollection) {
    throw new Error('collection not found');
  }

  schema.singleton = snapshotCollection.meta.singleton;

  for (const snapshotField of snapshot.fields) {
    if (snapshotField.collection !== collection) continue;

    const field: SchemaField = {
      name: snapshotField.field,
      type: snapshotField.type,
      hidden: snapshotField.meta.hidden,
      required: snapshotField.meta.required,
      reference: snapshotField.schema.foreign_key_table
        ? {
            collection: snapshotField.schema.foreign_key_table,
            key: snapshotField.schema.foreign_key_column,
            labelKey: snapshotField.schema.foreign_key_column,
          }
        : undefined,
    };
    schema.fields.push(field);
  }

  return schema;
}
