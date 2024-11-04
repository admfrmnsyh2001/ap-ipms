import { BaseList } from '@lib/fw/BaseList.js';
import type { ListAction } from '@lib/fw/ListAction.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';
import { t } from '@stores/i18n.js';
import { customElement } from 'lit/decorators.js';
import type { ItemAction } from '@lib/fw/ItemAction.js';
import type { Field, Schema } from '@roh/schema';
import { html } from 'lit';
import { ConfirmModal } from '@lib/components/ConfirmModal.js';
import type { Item } from './Item.js';
import type { Dao } from './Dao.js';

@customElement('crud-list')
export class CrudList extends BaseList<Item> {
  protected collection = '';
  protected dao!: Dao;
  protected schema!: Schema;

  protected actions: ListAction[] = [
    {
      variant: 'primary',
      label: t('Add'),
      icon: 'plus-lg',
      link: () => this.router.link(`${this.router.ctx.path}/-/add`),
    },
  ];

  protected itemActions: ItemAction<Item>[] = [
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
        await this.dao.delete(this.collection, item[pk] as string);
      },
    },
  ];

  connectedCallback(): void {
    super.connectedCallback();

    this.pageTitle = t('$token', this.collection);
  }

  protected async load(query: Query): Promise<QueryResult<Item>> {
    const result = await this.dao.search(this.collection, query);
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
