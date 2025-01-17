import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { CrudList } from './CrudList.js';

@customElement('a-local-list')
export class LocalList extends CrudList {
  protected collection = 'local';
  protected pageTitle = t('Local List');

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="id" label=${t('ID')}></c-table-column>
      <c-table-column name="name" label=${t('Name')}></c-table-column>
    `;
  }
}
