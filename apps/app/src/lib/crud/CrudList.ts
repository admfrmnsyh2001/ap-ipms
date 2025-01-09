import { BaseList } from '@lib/fw/BaseList.js';
import { customElement } from 'lit/decorators.js';
import type { Item } from './Item.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';
import type { Dao } from './Dao.js';
import { html } from 'lit';
import { ConfirmModal } from '@lib/components/ConfirmModal.js';
import { detectLabel } from './detect.js';

export interface CrudListField {
  name: string;
  label?: string;
  width?: number;
  align?: string;
}

export interface CrudListConfig {
  title: string;
  canAdd: boolean;
  canEdit: boolean;
  canRemove: boolean;
  fields: CrudListField[];
}

@customElement('crud-list')
export class CrudList extends BaseList<Item> {
  protected collection!: string;
  protected dao!: Dao;
  protected config!: CrudListConfig;

  async routeCallback(): Promise<void> {
    this.pageTitle = this.config.title;

    if (this.config.canAdd) {
      this.actions.push({
        label: 'Add',
        variant: 'primary',
        icon: 'plus-lg',
        link: () => this.router.link(`${this.router.ctx.path}/-/add`),
      });
    }

    if (this.config.canEdit) {
      this.itemActions.push({
        label: 'Edit',
        icon: 'pencil-square',
        link: (item: Item) => this.router.link(`${this.router.ctx.path}/${item.id}/edit`),
      });
    }

    if (this.config.canRemove) {
      this.itemActions.push({
        variant: 'danger',
        label: 'Remove',
        icon: 'trash',
        execute: async (item: Item) => {
          const confirmed = await ConfirmModal.show();
          if (!confirmed) {
            return;
          }
          await this.dao.delete(this.collection, item.id as string);
        },
      });
    }

    await super.routeCallback();
  }

  protected async load(originalQuery: Query): Promise<QueryResult<Item>> {
    const query = {
      fields: this.config.fields.map((field) => field.name),
      ...originalQuery,
    };
    const result = await this.dao.search(this.collection, query);
    return result;
  }

  protected renderTableColumns(): unknown {
    return this.config.fields.map(
      (field) => html`
        <c-table-column
          name=${field.name}
          label=${detectLabel(field)}
          width=${field.width ?? 160}
          align=${field.align ?? 'start'}
        ></c-table-column>
      `,
    );
  }
}
