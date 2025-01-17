import { Crud } from '@lib/crud/Crud.js';
import { t } from './i18n.js';
import type { CollectionInfo, Dao } from '@lib/crud/Dao.js';
import type { Item } from '@lib/crud/Item.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';
import { readItems, schemaSnapshot, type RestClient } from '@directus/sdk';
import { directusClient } from './directusClient.js';
import { lazy } from '@lib/router/routes/lazy.js';

class DirectusDao implements Dao {
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  private schema?: any;

  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  constructor(private directusClient: RestClient<any>) {}

  async inspect(collection: string): Promise<CollectionInfo> {
    if (!this.schema) {
      this.schema = await this.directusClient.request(schemaSnapshot());
    }

    if (!this.schema) {
      throw new Error('collection not found');
    }

    const schemaCollection = this.schema.collections.find(
      (col: { collection: string }) => col.collection === collection,
    );
    if (!schemaCollection) {
      throw new Error('collection not found');
    }

    const schemaFields = this.schema.fields.filter((field: { collection: string }) => field.collection === collection);

    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    const fields = schemaFields.map((field: any) => {
      return {
        name: field.field,
        type: field.type,
        required: field.meta.required,
      };
    });

    return {
      name: collection,
      fields,
    };
  }

  async search(collection: string, query?: Query): Promise<QueryResult> {
    const items = await this.directusClient.request(readItems(collection));
    return {
      items,
    };
  }

  create(collection: string, item: Item): Promise<void> {
    throw new Error('Method not implemented.');
  }
  read(collection: string, key: string): Promise<Item> {
    throw new Error('Method not implemented.');
  }
  update(collection: string, key: string, item: Item): Promise<void> {
    throw new Error('Method not implemented.');
  }
  delete(collection: string, key: string): Promise<void> {
    throw new Error('Method not implemented.');
  }
}

const dao = new DirectusDao(directusClient);

export const crud = new Crud({
  dao,
  collections: [
    {
      name: 'user',
      list: {
        fields: [
          { name: 'username' },
          { name: 'email' },
          { name: 'last_name' },
          { name: 'role.name', label: t('Role') },
        ],
      },
    },
    {
      name: 'role',
      list: {
        canRemove: true,
      },
    },
    {
      name: 'location',
    },
    {
      name: 'checkpoint',
      list: {
        fields: [
          { name: 'name' },
          { name: 'location.name', label: t('Location') },
          { name: 'supervisor.name', label: t('Supervisor') },
          { name: 'shift' },
        ],
      },
    },
    {
      name: 'device',
      list: {
        fields: [{ name: 'name' }],
      },
    },
    {
      name: 'organization',
      add: lazy(() => import('../features/admin/OrganizationAdd.js')),
    },
    {
      name: 'driver',
    },
    {
      name: 'vehicle',
    },
  ],
});
