import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { CrudList } from './CrudList.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';

@customElement('a-vehicle-list')
export class VehicleList extends CrudList {
  protected collection = 'vehicle';
  protected pageTitle = t('Vehicle List');

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="type.name" label=${t('Type')}></c-table-column>
      <c-table-column name="organization.name" label=${t('Organization')}></c-table-column>
      <c-table-column name="license_plate" label=${t('License Plate')}></c-table-column>
      <c-table-column name="status" label=${t('Status')}></c-table-column>
    `;
  }

  protected async load(query: Query): Promise<QueryResult> {
    query.fields = ['*', 'type.name', 'organization.name'];

    const result = await super.load(query);

    const now = new Date();
    result.items = result.items.map((item) => {
      item.status = new Date(item.valid_to as string) < now ? 'expired' : 'valid';
      return item;
    });

    return result;
  }
}
