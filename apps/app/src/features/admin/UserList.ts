import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { CrudList } from './CrudList.js';
import type { Query, QueryResult } from '@lib/fw/Query.js';
import { directusClient } from '@stores/directusClient.js';
import { deleteUser, readUsers } from '@directus/sdk';

@customElement('a-user-list')
export class UserList extends CrudList {
  protected collection = 'user';
  protected pageTitle = t('User List');

  protected renderTableColumns(): unknown {
    return html`
      <c-table-column name="username" label=${t('Username')} .renderer=${this.renderUsername}></c-table-column>
      <c-table-column name="first_name" label=${t('First Name')}></c-table-column>
      <c-table-column name="last_name" label=${t('Last Name')}></c-table-column>
      <c-table-column name="role.name" label=${t('Role')}></c-table-column>
    `;
  }

  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  private renderUsername(item: any) {
    return html`
      <td>
        <div>
          ${item.email.split('@')[0]}
        </div>
      </td>
    `;
  }

  protected async removeItem(item: Record<string, unknown>): Promise<void> {
    if ((item.email as string).startsWith('admin@')) {
      return;
    }
    await directusClient.request(deleteUser(item.id as string));
  }

  protected async load(query: Query): Promise<QueryResult> {
    if (!query.search) {
      // biome-ignore lint/performance/noDelete: <explanation>
      delete query.search;
    }

    query.fields = ['*', 'role.name'];

    const items = await directusClient.request(readUsers(query));
    return {
      items,
    };
  }
}
