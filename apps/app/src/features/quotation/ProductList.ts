import { customElement } from 'lit/decorators.js';
import { i18n } from '@stores/i18n.js';
import { html } from 'lit';
import { DirectusList } from '@lib/fw/directus/DirectusList.js';

const t = i18n.createTranslator('app');

@customElement('x-product-list')
export class ProductList extends DirectusList {
  protected collection = 'product';

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="id" label=${t('$token', 'id')} width="200"></c-table-column>
      <c-table-column name="name" label=${t('$token', 'name')} width="400"></c-table-column>
      <c-table-column name="uom" label=${t('$token', 'uom')}></c-table-column>
    `;
  }
}
