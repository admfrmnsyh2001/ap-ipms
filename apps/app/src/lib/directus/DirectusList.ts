import { BaseList } from '../fw/BaseList.js';
import { aggregate, deleteItem, readItems } from '@directus/sdk';
import type { Query, QueryResult } from '../fw/Query.js';
import type { ItemAction } from '../fw/ItemAction.js';
import { t } from '@stores/i18n.js';
import { ConfirmModal } from '@lib/components/ConfirmModal.js';
import type { ListAction } from '../fw/ListAction.js';
import type { DirectusRestClient } from './types.js';

export class DirectusList extends BaseList<Record<string, unknown>> {
  protected collection = '';
  protected client!: DirectusRestClient;

  protected actions: ListAction[] = [
    {
      variant: 'primary',
      label: t('Add'),
      icon: 'plus-lg',
      link: () => this.router.link(`${this.router.ctx.path}/-/add`),
    },
  ];

  protected itemActions: ItemAction<Record<string, unknown>>[] = [
    {
      label: t('Edit'),
      icon: 'pencil-square',
      link: (item) => this.router.link(`${this.router.ctx.path}/${item.id}/edit`),
    },
    {
      variant: 'danger',
      label: t('Remove'),
      icon: 'trash',
      execute: async (item) => {
        const confirmed = await ConfirmModal.show();
        if (!confirmed) {
          return;
        }

        await this.client.request(deleteItem(this.collection, item.id as string));
      },
    },
  ];

  connectedCallback(): void {
    super.connectedCallback();

    this.pageTitle = t('{} List', t('$token', this.collection));
  }

  protected async load(query: Query): Promise<QueryResult> {
    const items = await this.client.request(readItems(this.collection, query));
    const countResult = await this.client.request(
      aggregate(this.collection, {
        aggregate: { count: '*' },
        query,
      }),
    );

    return {
      items,
      count: countResult[0].count as unknown as number,
    };
  }
}
