import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { CrudList } from './CrudList.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';

@customElement('a-checkpoint-list')
export class CheckpointList extends CrudList {
  protected collection = 'checkpoint';
  protected pageTitle = t('Checkpoint List');

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="id" label=${t('ID')}></c-table-column>
      <c-table-column name="name" label=${t('Name')}></c-table-column>
      <c-table-column name="local.name" label=${t('Local')}></c-table-column>
      <c-table-column name="type" label=${t('Type')}></c-table-column>
      <c-table-column name="rb_ip" label=${t('RB Controller')}></c-table-column>
      <c-table-column name="ac_device_id" label=${t('AC Device ID')}></c-table-column>
    `;
  }

  protected load(query: Query): Promise<QueryResult> {
    query.fields = ['*', 'local.name'];
    return super.load(query);
  }
}
