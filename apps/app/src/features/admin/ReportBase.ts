import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { state } from 'lit/decorators.js';
import { BaseList } from '@lib/fw/BaseList.js';
import type { Filter, Query, QueryResult } from '@lib/fw/Query.js';
import { RecordField } from '@lib/fields/RecordField.js';

export class ReportBase extends BaseList {
  @state()
  protected submitting = false;

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="date" label=${t('Date')}></c-table-column>
    `;
  }

  protected renderToolbar(): unknown {
    return html`
      <div class="border rounded p-3 mb-3">
        <form @submit=${this.onSubmit}>
          <f-record-field .value=${this.query.filter}>
            ${this.renderSearchForm()}
          </f-record-field>

          <div>
            <c-button variant="primary" type="submit"
              icon="search"
              label=${t('Search')}
              ?processing=${this.submitting}
            ></c-button>

            <c-button variant="secondary" type="button"
              icon="file-spreadsheet"
              label=${t('Export')}
              @click=${this.onExport}
            ></c-button>
          </div>
        </form>
      </div>
    `;
  }

  protected renderSearchForm(): unknown {
    return;
  }

  protected onExport() {
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    function convertArrayOfObjectsToCSV(items?: any[]) {
      if (!items) {
        return '';
      }
      const header = Object.keys(items[0]).join(',');
      const rows = items.map((row) => Object.values(row).join(','));
      return `${header}\n${rows.join('\n')}`;
    }

    if (!this.items?.length) {
      return;
    }

    const csvContent = convertArrayOfObjectsToCSV(this.items);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'exported.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  protected async onSubmit(evt: Event) {
    evt.preventDefault();

    const record = RecordField.of(evt.target);
    if (!record.validate()) {
      return;
    }

    this.submitting = true;
    try {
      this.query = {
        filter: record.value as Filter,
      };
      const result = await this.load(this.query);
      this.items = result.items;

      this.submitting = false;
      return true;
    } catch (err) {
      this.errorCallback(err);
      this.submitting = false;
      return false;
    }
  }

  protected async load(query: Query): Promise<QueryResult<Record<string, unknown>>> {
    return { items: [] };
  }
}
