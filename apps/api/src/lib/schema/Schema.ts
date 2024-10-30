import { Collection, type CollectionInfo } from './Collection.js';
import type { Diff } from './Diff.js';
import { AddCollection } from './diffs/AddCollection.js';
import { RemoveCollection } from './diffs/RemoveCollection.js';
import { unionNames } from './utils.js';

export interface SchemaInfo {
  collections: CollectionInfo[];
}

export class Schema {
  readonly collectionNames: string[] = [];

  private readonly collections = new Map<string, Collection>();

  constructor(info: SchemaInfo) {
    for (const collectionInfo of info.collections) {
      const collection = new Collection(collectionInfo);
      if (this.collections.has(collection.name)) {
        throw new Error(`duplicate collection, ${collection.name}`);
      }
      this.collections.set(collection.name, collection);
      this.collectionNames.push(collection.name);
    }
  }

  diff(schema: Schema): Diff[] {
    const diffs: Diff[] = [];

    const collectionNames = unionNames(this.collectionNames, schema.collectionNames);

    for (const name of collectionNames) {
      if (!this.hasCollection(name)) {
        diffs.push(new AddCollection(schema.collection(name)));
        continue;
      }

      if (!schema.hasCollection(name)) {
        diffs.push(new RemoveCollection(name));
        continue;
      }

      diffs.push(...this.collection(name).diff(schema.collection(name)));
    }

    return diffs;
  }

  hasCollection(name: string): boolean {
    return this.collections.has(name);
  }

  collection(name: string): Collection {
    const collection = this.collections.get(name);
    if (!collection) {
      throw new Error(`collection not found, ${name}`);
    }

    return collection;
  }

  toJSON(): SchemaInfo {
    return {
      collections: this.collectionNames.map((name) => this.collection(name).toJSON()),
    };
  }
}
