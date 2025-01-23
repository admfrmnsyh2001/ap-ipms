import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { CrudList } from './CrudList.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';

@customElement('a-bypass-list')
export class BypassList extends CrudList {
  protected collection = 'bypass';
  protected pageTitle = t('Pending Bypass List');

  protected canAdd = false;
  protected canEdit = true;
  protected canRemove = false;

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="checkpoint.name" label=${t('Checkpoint')}></c-table-column>
      <c-table-column name="checkpoint.type" label=${t('Type')}></c-table-column>
      <c-table-column name="occurred_at" label=${t('Occurred At')} width="200" .renderer=${time}></c-table-column>
    `;
  }

  protected load(query: Query): Promise<QueryResult> {
    query.fields = ['*', 'checkpoint.name', 'checkpoint.type'];
    query.filter = {
      reported_by: { _null: true },
    };
    return super.load(query);
  }
}

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
function time(item: any, key: string) {
  const date = new Date(item[key]);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Bulan dimulai dari 0
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  const value = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

  return html`
    <td>
      <div class="text-nowrap text-truncate text-start value">
        ${value}
      </div>
    </td>
  `;
}
