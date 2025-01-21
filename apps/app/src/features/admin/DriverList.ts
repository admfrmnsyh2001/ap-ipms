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
      <c-table-column name="organization.name" label=${t('Organization')} width="200"></c-table-column>
      <c-table-column name="name" label=${t('Name')} width="200"></c-table-column>
      <c-table-column name="identity_no" label=${t('ID No')}></c-table-column>
      <c-table-column name="status" label=${t('Status')}></c-table-column>
    `;
  }

  protected async load(query: Query): Promise<QueryResult> {
    query.fields = ['*', 'organization.name'];
    const result = await super.load(query);

    const now = new Date();
    result.items = result.items.map((item) => {
      item.status = new Date(item.valid_to as string) < now ? 'expired' : 'valid';
      return item;
    });

    return result;
  }
}
