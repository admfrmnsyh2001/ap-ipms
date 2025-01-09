import type { CollectionInfo, Dao } from '@lib/crud/Dao.js';
import type { Item } from '@lib/crud/Item.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';
import type { Api } from './Api.js';
import { readSchema } from './readSchema.js';
import { readItem } from './readItem.js';
import { readItems } from './readItems.js';
import { createItem } from './createItem.js';
import { updateItem } from './updateItem.js';
import { deleteItem } from './deleteItem.js';

export class ApiDao implements Dao {
  private collectionInfos?: Record<string, CollectionInfo>;

  constructor(private readonly api: Api) {}

  async inspect(collection: string): Promise<CollectionInfo> {
    if (!this.collectionInfos) {
      this.collectionInfos = {};
      const schemaInfo = await this.api.request(readSchema());
      for (const info of schemaInfo.collections) {
        this.collectionInfos[info.name] = info;
      }
    }

    const info = this.collectionInfos?.[collection];
    if (!info) {
      throw new Error(`cannot inspect collection: ${collection}`);
    }
    return info;
  }

  async search(collection: string, query?: Query): Promise<QueryResult> {
    const result = await this.api.request(readItems(collection, query));
    return result;
  }

  async create(collection: string, item: Item): Promise<void> {
    await this.api.request(createItem(collection, item));
  }

  async read(collection: string, key: string): Promise<Item> {
    const item = await this.api.request(readItem(collection, key));
    return item;
  }

  async update(collection: string, key: string, item: Item): Promise<void> {
    await this.api.request(updateItem(collection, key, item));
  }

  async delete(collection: string, key: string): Promise<void> {
    await this.api.request(deleteItem(collection, key));
  }
}
