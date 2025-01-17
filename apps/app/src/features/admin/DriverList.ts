import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { CrudList } from './CrudList.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';

@customElement('a-driver-list')
export class DriverList extends CrudList {
  protected collection = 'driver';
  protected pageTitle = t('Driver List');

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="organization.name" label=${t('Organization')}></c-table-column>
      <c-table-column name="name" label=${t('Name')}></c-table-column>
      <c-table-column name="identity_no" label=${t('ID No')}></c-table-column>
      <c-table-column name="status" label=${t('Status')}></c-table-column>
    `;
  }

  protected load(query: Query): Promise<QueryResult> {
    query.fields = ['*', 'organization.name'];
    return super.load(query);
  }
}
