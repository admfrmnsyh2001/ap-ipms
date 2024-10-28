import { customElement } from 'lit/decorators.js';
import { html } from 'lit';
import '@lib/fields/TextField.js';
import '@lib/fields/TextareaField.js';
import { i18n } from '@stores/i18n.js';
import { email, phone } from '@lib/fields/rules.js';
import { DirectusAdd } from '@lib/fw/directus/DirectusAdd.js';
import { readItems } from '@directus/sdk';
import type { DirectusRestClient } from '@lib/fw/directus/types.js';

const t = i18n.createTranslator('app');

function idFormat(value: string) {
  const matches = /^C\.\d{5}$/.exec(value);
  if (!matches) {
    return 'invalid';
  }
}

@customElement('x-customer-add')
export class CustomerAdd extends DirectusAdd {
  protected collection = 'customer';

  protected renderLayout(): unknown {
    return html`
      <div class="mb-3 row">
        <div class="col">
          <f-text-field
            name="id"
            label=${t('Id')}
            disabled
            .rules=${[idFormat]}
          ></f-text-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <f-text-field
            name="name"
            label=${t('Name')}
            required
          ></f-text-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <f-text-field
            name="business_phone"
            label=${t('Business Phone')}
            required
            .rules=${[phone()]}
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            name="mobile_phone"
            label=${t('Mobile Phone')}
            .rules=${[phone()]}
          ></f-text-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <f-text-field
            name="email"
            label=${t('Email')}
            .rules=${[email()]}
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            name="fax"
            label=${t('Fax')}
            .rules=${[phone()]}
          ></f-text-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <f-text-field
            name="website"
            label=${t('Website')}
          ></f-text-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <f-textarea-field
            name="address"
            label=${t('Address')}
          ></f-textarea-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <f-text-field
            name="npwp"
            label=${t('NPWP')}
          ></f-text-field>
        </div>
      </div>
    `;
  }

  protected async submit(value: Record<string, unknown>) {
    value.id = await nextId(this.client);
    const errors = await super.submit(value);
    return errors;
  }
}

async function nextId(client: DirectusRestClient) {
  const now = new Date();
  const padddedYear = (now.getFullYear() % 1000).toString().padStart(2, '0');
  const paddedMonth = (now.getMonth() + 1).toString().padStart(2, '0');
  const prefix = `C.${padddedYear}${paddedMonth}.`;

  const [lastRow] = await client.request(
    readItems('customer', {
      limit: 1,
      sort: '-id',
      filter: {
        id: { _starts_with: prefix },
      },
    }),
  );

  if (!lastRow) {
    return `${prefix}0001`;
  }

  const nextOrder = Number(lastRow.id.split('.').pop()) + 1;
  return `${prefix}${nextOrder.toString().padStart(4, '0')}`;
}
