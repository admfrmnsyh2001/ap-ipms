import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { CrudList } from './CrudList.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';

@customElement('a-approval-list')
export class ApprovalList extends CrudList {
  protected collection = 'approval';
  protected pageTitle = t('Approval List');

  protected canAdd = false;
  protected canEdit = false;
  protected canRemove = false;

  async routeCallback(): Promise<void> {
    this.itemActions.push({
      label: 'Show',
      icon: 'eye',
      link: (item) => this.router.link(`${this.router.ctx.path}/${item.id}/show`),
    });

    await super.routeCallback();
  }

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="type" label=${t('Type')}></c-table-column>
      <c-table-column name="checkpoint.name" label=${t('Checkpoint')}></c-table-column>
      <c-table-column name="at" label=${t('At')}></c-table-column>
    `;
  }

  protected load(query: Query): Promise<QueryResult> {
    query.fields = ['*', 'checkpoint.name'];
    query.filter = {
      by: { _null: true },
    };
    return super.load(query);
  }
}
