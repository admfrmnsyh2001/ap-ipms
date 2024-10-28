import { Modal } from '@lib/components/Modal.js';
import { i18n } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import './ProductField.js';
import '@lib/fields/SelectField.js';
import '@lib/fields/TextField.js';
import '@lib/fields/NumberField.js';
import '@lib/fields/ToggleField.js';
import { directusClient } from '@stores/directusClient.js';
import { readItem } from '@directus/sdk';
import { formatDecimal } from '@lib/formatters/formatDecimal.js';
import { RecordField } from '@lib/fields/RecordField.js';
import type { QuotationProductLine } from '../Quotation.js';

const t = i18n.createTranslator('app');

interface Product {
  id: string;
  name: string;
  uom_1: string;
  uom_2: string;
  uom_3: string;
  partner_price_1: number;
  partner_price_2: number;
  partner_price_3: number;
  retail_price_1: number;
  retail_price_2: number;
  retail_price_3: number;
}

@customElement('x-quotation-product-form')
export class QuotationProductForm extends Modal<QuotationProductLine> {
  public customerType = '';

  @state()
  private trackUom = '';

  @state()
  private product?: Product;

  async connectedCallback() {
    super.connectedCallback();

    this.size = 'xl';

    if (!this.value) {
      return;
    }

    this.product = await directusClient.request<Product>(readItem('product', this.value.product));
    this.trackUom = this.value.uom;
  }

  protected renderBody(): unknown {
    return html`
      <div class="card">
        <div class="card-header">
          ${t('Add Product')}
        </div>

        <div class="card-body">
          <form @submit=${this.onSubmit}>
            <f-record-field
              .value=${this.value}
              @mutate=${this.onMutate}
            >
              <div class="row mb-3">
                <div class="col">
                  <x-product-field
                    label="${t('Product')}"
                    name="product"
                    required
                  ></x-product-field>
                </div>

                <div class="col">
                  <f-text-field
                    label="${t('Label')}"
                    name="value"
                  ></f-text-field>
                </div>
              </div>

              <div class="row mb-3">
                <div class="col">
                  <f-number-field
                    label="${t('Quantity')}"
                    name="quantity"
                    required
                  ></f-number-field>
                </div>

                <div class="col">
                  <f-select-field
                    label="${t('UOM')}"
                    name="uom"
                    required
                    .options=${this.uomOptions()}
                  ></f-select-field>
                </div>
              </div>

              <div class="row mb-3">
                <div class="col">
                  <f-number-field
                    label="${t('Price')}"
                    name="price"
                    required
                  ></f-number-field>
                </div>
                <div class="col">
                  <label> ${t('Total')} </label>
                  <div class="form-control">
                    ${formatDecimal(this.calcTotal())}
                  </div>
                </div>
              </div>

              <div class="mb-3">
                <f-toggle-field
                  label=${t('VAT')}
                  name="vat"
                ></f-toggle-field>
              </div>

              <div>
                <c-button variant="primary" type="submit" label=${t('Save')}></c-button>
              </div>
            </f-record-field>
          </form>
        </div>
      </div>
    `;
  }

  private calcTotal(): number {
    const price = this.value?.price ?? 0;
    const quantity = this.value?.quantity ?? 0;
    return price * quantity;
  }

  private async onMutate(evt: Event) {
    this.value = (evt.target as unknown as { value: QuotationProductLine }).value;

    const changes: Record<string, unknown> = {};

    if (this.value.product !== this.product?.id) {
      this.product = await directusClient.request<Product>(readItem('product', this.value.product));
      changes.value = this.product.name;
    }

    if (this.value.uom !== this.trackUom) {
      this.trackUom = this.value.uom;

      if (!this.customerType) {
        throw new Error('invalid customer type');
      }

      if (this.product) {
        changes.price = getPriceByUom(this.customerType, this.product, this.value.uom);
      }
    }

    if (Object.keys(changes)) {
      this.value = {
        ...this.value,
        ...changes,
      };
    }
  }

  private uomOptions() {
    const options: Record<string, string> = {
      '': '',
    };

    if (!this.product) {
      return options;
    }

    if (this.product.uom_1) {
      options[this.product.uom_1] = this.product.uom_1;
    }
    if (this.product.uom_2) {
      options[this.product.uom_2] = this.product.uom_2;
    }
    if (this.product.uom_3) {
      options[this.product.uom_3] = this.product.uom_3;
    }

    return options;
  }

  private onSubmit(evt: Event) {
    evt.preventDefault();

    const record = RecordField.childOf(evt.target);
    if (!record.ok()) {
      return;
    }

    if (!this.value) {
      throw new Error('undefined value');
    }

    this.returnValue({
      ...this.value,
      kind: 'product',
    });
  }
}

function getPriceByUom(customerType: string, product: Product, uom: string): unknown {
  switch (uom) {
    case product.uom_1:
      return customerType === 'retail' ? product.retail_price_1 : product.partner_price_1;
    case product.uom_2:
      return customerType === 'retail' ? product.retail_price_2 : product.partner_price_2;
    case product.uom_3:
      return customerType === 'retail' ? product.retail_price_3 : product.partner_price_3;
  }

  throw new Error('Function not implemented.');
}
