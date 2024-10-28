import { customElement } from 'lit/decorators.js';
import { html } from 'lit';
import { DirectusList } from '@lib/fw/directus/DirectusList.js';
import { t } from '@stores/i18n.js';

@customElement('x-customer-list')
export class CustomerList extends DirectusList {
  protected collection = 'customer';

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="id" label=${t('$token', 'id')} width="150"></c-table-column>
      <c-table-column name="name" label=${t('$token', 'name')} width="200"></c-table-column>
      <c-table-column name="business_phone" label=${t('$token', 'business_phone')}></c-table-column>
      <c-table-column name="mobile_phone" label=${t('$token', 'mobile_phone')}></c-table-column>
      <c-table-column name="email" label=${t('$token', 'email')}></c-table-column>
    `;
  }
}
