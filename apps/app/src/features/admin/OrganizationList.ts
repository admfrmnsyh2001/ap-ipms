import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { CrudList } from './CrudList.js';

@customElement('a-organization-list')
export class OrganizationList extends CrudList {
  protected collection = 'organization';
  protected pageTitle = t('Organization List');

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="name" label=${t('Name')}></c-table-column>
      <c-table-column name="contact_person" label=${t('CP')}></c-table-column>
      <c-table-column name="phone" label=${t('Phone')}></c-table-column>
      <c-table-column name="email" label=${t('Email')}></c-table-column>
      <c-table-column name="status" label=${t('Status')}></c-table-column>
    `;
  }
}
