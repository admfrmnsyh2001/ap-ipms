import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';
import '@lib/fields/SelectField.js';
import '@lib/fields/TextField.js';
import './DirectusLookupField.js';
import { config } from '@stores/config.js';
import { ReportBase } from './ReportBase.js';

@customElement('a-report-detail')
export class ReportDetail extends ReportBase {
  protected pageTitle = t('Report Detail');

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="at" label=${t('At')}></c-table-column>
      <c-table-column name="license_plate" label=${t('License Plate')}></c-table-column>
      <c-table-column name="type" label=${t('Type')}></c-table-column>
      <c-table-column name="name" label=${t('Name')}></c-table-column>
      <c-table-column name="bus" label=${t('Bus')}></c-table-column>
      <c-table-column name="truck" label=${t('Truck')}></c-table-column>
      <c-table-column name="car" label=${t('Car')}></c-table-column>
      <c-table-column name="motorcycle" label=${t('Motorcycle')}></c-table-column>
      <c-table-column name="other" label=${t('Other')}></c-table-column>
    `;
  }

  protected renderSearchForm(): unknown {
    return html`
      <div class="mb-3 row">
        <div class="col">
          <f-text-field type="date"
            name="start_date"
            label=${t('Start Date')}
            required
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field type="date"
            name="end_date"
            label=${t('End Date')}
            required
          ></f-text-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <f-select-field
            name="type"
            label=${t('Type')}
          >
            <option value="">--</option>
            <option value="in">in</option>
            <option value="out">out</option>
          </f-select-field>
        </div>

        <div class="col">
          <f-select-field
            name="name"
            label=${t('Activity')}
          >
            <option value="">--</option>
            <option value="NormalChecked">normal</option>
            <option value="ExpiredChecked">expired</option>
            <option value="TemporaryChecked">temporary</option>
            <option value="BypassChecked">bypass</option>
          </f-select-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <a-dlookup-field
            name="organization"
            label=${t('Organization')}
            collection="organization"
          ></a-dlookup-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <a-dlookup-field
            name="vehicle"
            labelpath="license_plate"
            valuepath="id"
            label=${t('Vehicle')}
            collection="vehicle"
          ></a-dlookup-field>
        </div>
      </div>

    `;
  }
  protected async load(query: Query): Promise<QueryResult<Record<string, unknown>>> {
    const filter = query.filter;
    if (!filter) {
      return { items: [] };
    }

    const qs = Object.keys(filter)
      .filter((key) => filter[key])
      .map((key) => `${key}=${filter?.[key]}`)
      .join('&');

    const reportUrl = `${config.directusUrl}/ipms/reports/detail?${qs}`;
    const resp = await fetch(reportUrl);
    const result = await resp.json();
    return {
      items: result.items,
    };
  }
}
