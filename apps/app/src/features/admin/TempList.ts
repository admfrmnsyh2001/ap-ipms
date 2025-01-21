import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { CrudList } from './CrudList.js';

@customElement('a-temp-list')
export class TempList extends CrudList {
  protected collection = 'temp';
  protected pageTitle = t('Temporary List');

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="name" label=${t('Name')} width="200"></c-table-column>
      <c-table-column name="organization" label=${t('Organization')} width="200"></c-table-column>
      <c-table-column name="start_date" label=${t('Start Date')}></c-table-column>
      <c-table-column name="end_date" label=${t('End Date')}></c-table-column>
    `;
  }
}
