import { BaseList } from '@lib/fw/BaseList.js';
import type { ListAction } from '@lib/fw/ListAction.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';
import { t } from '@stores/i18n.js';
import { customElement } from 'lit/decorators.js';
import type { Api } from '../Api.js';
import { readItems } from '../readItems.js';
import type { ItemAction } from '@lib/fw/ItemAction.js';
import type { Field, Schema } from '@roh/schema';
import { html } from 'lit';
import { ConfirmModal } from '@lib/components/ConfirmModal.js';
import { deleteItem } from '../deleteItem.js';

@customElement('apicrud-list')
export class CrudList extends BaseList {
  protected collection = '';
  protected api!: Api;
  protected schema!: Schema;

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

        const pk = this.schema.collection(this.collection).primaryKey();
        await this.api.request(deleteItem(this.collection, item[pk] as string));
      },
    },
  ];

  connectedCallback(): void {
    super.connectedCallback();

    this.pageTitle = t('$token', this.collection);
  }

  protected async load(query: Query): Promise<QueryResult<Record<string, unknown>>> {
    const result = await this.api.request(readItems(this.collection));
    return result;
  }

  protected renderTableColumns(): unknown {
    const collection = this.schema.collection(this.collection);
    const fields = collection.fieldNames.map((name) => collection.field(name));

    return fields.map(
      (field) => html`
        <c-table-column
          name=${field.name}
          label=${t('$token', field.name)}
          width="150"
          align=${detectAlign(field)}
        ></c-table-column>
      `,
    );
  }
}

function detectAlign(field: Field) {
  if (['integer', 'float'].includes(field.type)) {
    return 'end';
  }

  return 'start';
}
