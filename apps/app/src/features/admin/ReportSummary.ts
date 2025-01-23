import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';
import '@lib/fields/TextField.js';
import { config } from '@stores/config.js';
import { ReportBase } from './ReportBase.js';

@customElement('a-report-summary')
export class ReportSummary extends ReportBase {
  protected pageTitle = t('Report Summary');

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="date_at" label=${t('Date')}></c-table-column>
      <c-table-column name="in_NormalChecked" label=${t('Normal IN')} align="end"></c-table-column>
      <c-table-column name="in_ExpiredChecked" label=${t('Expired IN')} align="end"></c-table-column>
      <c-table-column name="in_TemporaryChecked" label=${t('Temporary IN')} align="end"></c-table-column>
      <c-table-column name="in_BypassChecked" label=${t('Bypass IN')} align="end"></c-table-column>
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
    `;
  }
  protected async load(query: Query): Promise<QueryResult<Record<string, unknown>>> {
    const filter = query.filter;
    if (!filter) {
      return { items: [] };
    }

    const reportUrl = `${config.directusUrl}/ipms/reports/summary?start_date=${filter.start_date}&end_date=${filter.end_date}`;
    const resp = await fetch(reportUrl);
    const result = await resp.json();
    return {
      items: result.items,
    };
  }
}
