import type { Diff } from './Diff.js';
import { AddField } from './diffs/AddField.js';
import { AddIndex } from './diffs/AddIndex.js';
import { AlterField } from './diffs/AlterField.js';
import { AlterRelation } from './diffs/AlterRelation.js';
import { RemoveField } from './diffs/RemoveField.js';
import { RemoveIndex } from './diffs/RemoveIndex.js';
import { Field, type FieldInfo } from './Field.js';
import { SchemaIndex, type SchemaIndexInfo } from './SchemaIndex.js';
import { unionNames } from './utils.js';

export interface CollectionInfo {
  name: string;
  singleton?: boolean;
  fields: FieldInfo[];
  indexes?: SchemaIndexInfo[];
}

export class Collection {
  readonly name: string = '';
  readonly singleton: boolean = false;
  readonly fieldNames: string[] = [];
  readonly indexNames: string[] = [];

  private readonly fields = new Map<string, Field>();
  private readonly indexes = new Map<string, SchemaIndex>();

  constructor(info: CollectionInfo) {
    this.name = info.name;
    this.singleton = info.singleton ?? false;
    this.populateFields(info);
    this.populateIndexes(info);
    this.assertFields();
  }

  private assertFields() {
    if (!this.fieldNames.length) {
      throw new Error('collection must have field');
    }
  }

  private populateIndexes(info: CollectionInfo) {
    for (const indexInfo of info.indexes ?? []) {
      const index = new SchemaIndex(indexInfo);
      if (this.indexes.has(index.hashCode)) {
        throw new Error(`duplicate index, ${index.hashCode}`);
      }
      this.indexes.set(index.hashCode, index);
      this.indexNames.push(index.hashCode);
    }
  }

  private populateFields(info: CollectionInfo) {
    for (const fieldInfo of info.fields) {
      const field = new Field(fieldInfo);
      if (this.fields.has(field.name)) {
        throw new Error(`duplicate field, ${field.name}`);
      }
      this.fields.set(field.name, field);
      this.fieldNames.push(field.name);
    }
  }

  field(name: string): Field {
    const field = this.fields.get(name);
    if (!field) {
      throw new Error(`undefined field, ${name}`);
    }
    return field;
  }

  index(name: string): SchemaIndex {
    const index = this.indexes.get(name);
    if (!index) {
      throw new Error(`undefined index, ${name}`);
    }
    return index;
  }

  diff(collection: Collection): Diff[] {
    const diffs: Diff[] = [];

    const fieldNames = unionNames(this.fieldNames, collection.fieldNames);
    for (const name of fieldNames) {
      if (!this.fieldNames.includes(name)) {
        diffs.push(new AddField(collection.name, collection.field(name)));
        continue;
      }

      if (!collection.fieldNames.includes(name)) {
        diffs.push(new RemoveField(collection.name, name));
        continue;
      }

      const ownField = this.field(name);
      const otherField = collection.field(name);
      if (!ownField.equals(otherField)) {
        diffs.push(new AlterField(collection.name, otherField));
      }

      if (ownField.relation?.hashCode !== otherField.relation?.hashCode) {
        diffs.push(new AlterRelation(collection.name, name, otherField.relation));
      }
    }

    const indexNames = unionNames(this.indexNames, collection.indexNames);
    for (const name of indexNames) {
      if (!this.indexNames.includes(name)) {
        diffs.push(new AddIndex(collection.name, collection.index(name)));
      }

      if (!collection.indexNames.includes(name)) {
        diffs.push(new RemoveIndex(collection.name, this.index(name)));
      }
    }

    return diffs;
  }

  toJSON(): CollectionInfo {
    return {
      name: this.name,
      singleton: this.singleton,
      fields: this.fieldNames.map((name) => this.field(name).toJSON()),
      indexes: this.indexNames.map((name) => this.index(name).toJSON()),
    };
  }

  primaryKey(): string {
    const key = this.fieldNames.find((name) => this.field(name).primary);
    if (!key) {
      throw new Error('undefined primary key');
    }
    return key;
  }
}
