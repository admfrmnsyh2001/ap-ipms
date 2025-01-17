import { deleteItem, readItems } from '@directus/sdk';
import { ConfirmModal } from '@lib/components/ConfirmModal.js';
import { BaseList } from '@lib/fw/BaseList.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';
import { directusClient } from '@stores/directusClient.js';
import { t } from '@stores/i18n.js';
import { html } from 'lit';

export class CrudList extends BaseList {
  protected pageTitle = 'Item List';
  protected collection = '';
  protected fields?: string[];
  protected canAdd = true;
  protected canEdit = true;
  protected canDelete = false;

  async routeCallback(): Promise<void> {
    if (this.canAdd) {
      this.actions.push({
        label: 'Add',
        variant: 'primary',
        icon: 'plus-lg',
        link: () => this.router.link(`${this.router.ctx.path}/-/add`),
      });
    }

    if (this.canEdit) {
      this.itemActions.push({
        label: 'Edit',
        icon: 'pencil-square',
        link: (item) => this.router.link(`${this.router.ctx.path}/${item.id}/edit`),
      });
    }

    if (this.canDelete) {
      this.itemActions.push({
        variant: 'danger',
        label: 'Remove',
        icon: 'trash',
        execute: async (item) => {
          const confirmed = await ConfirmModal.show();
          if (!confirmed) {
            return;
          }
          await directusClient.request(deleteItem(this.collection, item.id as string));
        },
      });
    }

    await super.routeCallback();
  }

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="name" label=${t('Name')}></c-table-column>
    `;
  }

  protected async load(query: Query): Promise<QueryResult> {
    if (!query.search) {
      // biome-ignore lint/performance/noDelete: <explanation>
      delete query.search;
    }

    const items = await directusClient.request(readItems(this.collection, query));
    return {
      items,
    };
  }
}
