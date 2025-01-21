import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { CrudList } from './CrudList.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';

@customElement('a-bypass-list')
export class BypassList extends CrudList {
  protected collection = 'bypass';
  protected pageTitle = t('Pending Bypass List');

  protected canAdd = false;
  protected canEdit = true;
  protected canRemove = false;

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="checkpoint.name" label=${t('Checkpoint')}></c-table-column>
      <c-table-column name="checkpoint.type" label=${t('Type')}></c-table-column>
      <c-table-column name="occurred_at" label=${t('Occurred At')}></c-table-column>
    `;
  }

  protected load(query: Query): Promise<QueryResult> {
    query.fields = ['*', 'checkpoint.name', 'checkpoint.type'];
    query.filter = {
      reported_by: { _null: true },
    };
    return super.load(query);
  }
}
