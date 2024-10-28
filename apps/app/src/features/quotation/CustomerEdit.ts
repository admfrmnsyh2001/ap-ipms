import { customElement } from 'lit/decorators.js';
import { html } from 'lit';
import '@lib/fields/TextField.js';
import '@lib/fields/TextareaField.js';
import { i18n } from '@stores/i18n.js';
import { email, phone } from '@lib/fields/rules.js';
import { DirectusEdit } from '@lib/fw/directus/DirectusEdit.js';

const t = i18n.createTranslator('app');

@customElement('x-customer-edit')
export class CustomerEdit extends DirectusEdit {
  protected collection = 'customer';

  protected renderLayout(): unknown {
    return html`
      <div class="mb-3 row">
        <div class="col">
          <f-text-field
            name="id"
            label=${t('Id')}
            disabled
          ></f-text-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <f-text-field
            name="prefix"
            label=${t('Prefix')}
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            name="suffix"
            label=${t('Suffix')}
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
}
