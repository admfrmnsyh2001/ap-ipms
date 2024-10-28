import { customElement } from 'lit/decorators.js';
import { html } from 'lit';
import '@lib/fields/TextField.js';
import { i18n } from '@stores/i18n.js';
import '@lib/fields/NumberField.js';
import './components/UomField.js';
import { DirectusEdit } from '@lib/fw/directus/DirectusEdit.js';

const t = i18n.createTranslator('app');

@customElement('x-product-edit')
export class ProductEdit extends DirectusEdit {
  protected collection = 'product';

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
            name="name"
            label=${t('Name')}
            required
          ></f-text-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <f-textarea-field
            name="description"
            label=${t('Description')}
          ></f-textarea-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <x-uom-field
            name="uom"
            label=${t('UOM')}
          ></x-uom-field>
        </div>

        <div class="col">
          <f-number-field
            name="buy_price"
            label=${t('Buy Price')}
          ></f-number-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <x-uom-field
            name="uom_1"
            label=${t('UOM 1')}
          ></x-uom-field>
        </div>

        <div class="col">
          <f-number-field
            name="partner_price_1"
            label=${t('Partner Price 1')}
          ></f-number-field>
        </div>

        <div class="col">
          <f-number-field
            name="retail_price_1"
            label=${t('Retail Price 1')}
          ></f-number-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <x-uom-field
            name="uom_2"
            label=${t('UOM 2')}
          ></x-uom-field>
        </div>

        <div class="col">
          <f-number-field
            name="partner_price_2"
            label=${t('Partner Price 2')}
          ></f-number-field>
        </div>

        <div class="col">
          <f-number-field
            name="retail_price_2"
            label=${t('Retail Price 2')}
          ></f-number-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <x-uom-field
            name="uom_3"
            label=${t('UOM 3')}
          ></x-uom-field>
        </div>

        <div class="col">
          <f-number-field
            name="partner_price_3"
            label=${t('Partner Price 3')}
          ></f-number-field>
        </div>

        <div class="col">
          <f-number-field
            name="retail_price_3"
            label=${t('Retail Price 3')}
          ></f-number-field>
        </div>
      </div>
    `;
  }
}
