import { customElement } from 'lit/decorators.js';
import { DirectusList } from '@lib/fw/directus/DirectusList.js';
import { html } from 'lit';
import type { Query, QueryResult } from '@lib/fw/Query.js';
import { t } from '@stores/i18n.js';

@customElement('x-quotation-list')
export class QuotationList extends DirectusList {
  protected collection = 'quotation';

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="id" label=${t('$token', 'id')} width="200"></c-table-column>
      <c-table-column name="customer.name" label=${t('Customer')} width="300"></c-table-column>
      <c-table-column name="customer_type" label=${t('Type')}></c-table-column>
      <c-table-column name="date" label=${t('$token', 'date')}></c-table-column>
      <c-table-column name="status" label=${t('$token', 'status')}></c-table-column>
    `;
  }

  protected async load(query: Query): Promise<QueryResult> {
    const q = {
      ...query,
      fields: ['*', 'customer.*'],
      sort: ['-id'],
    };
    const result = await super.load(q);
    return result;
  }
}
