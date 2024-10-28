import { readItems } from '@directus/sdk';
import { directusClient } from '@stores/directusClient.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { LookupField } from '@lib/fields/LookupField.js';

@customElement('x-customer-field')
export class CustomerField extends LookupField {
  protected itemRenderer = (item: Record<string, unknown>) => {
    return html`
      <div>
        <div class="small">
          ${item.id}
        </div>
        <div>
          ${item.name}
        </div>
      </div>
    `;
  };

  protected lookup = async (search: string) => {
    return await directusClient.request(readItems('customer', { search }));
  };
}
