import { customElement, state } from 'lit/decorators.js';
import { html } from 'lit';
import '@lib/fields/TextField.js';
import '@lib/fields/SelectField.js';
import '@lib/fields/TextareaField.js';
import { i18n } from '@stores/i18n.js';
import './components/CustomerField.js';
import './components/EmployeeField.js';
import './components/QuotationLines.js';
import './components/PaymentTermField.js';
import { calcSubTotal, calcTotal, calcVat, type Quotation, reorderQuotationLines } from './Quotation.js';
import { DirectusEdit } from '@lib/fw/directus/DirectusEdit.js';
import { readItem } from '@directus/sdk';
import { QuotationPrint } from './QuotationPrint.js';
import { formatDecimal } from '@lib/formatters/formatDecimal.js';

const t = i18n.createTranslator('app');

@customElement('x-quotation-edit')
export class QuotationEdit extends DirectusEdit<Quotation> {
  protected collection = 'quotation';

  @state()
  private customerType = '';

  protected renderLayout(): unknown {
    return html`
      <div class="mb-3 d-flex">
        <div class="flex-grow-1">
          <c-button variant="primary" label=${t('Print')}
            @click=${this.onPrintClick}
          ></c-button>

          <c-button variant="primary" label=${t('Win')}
            @click=${this.onWinClick}
          ></c-button>

          <c-button variant="primary" label=${t('Lose')}
            @click=${this.onLoseClick}
          ></c-button>
        </div>

        <div>
          ${this.value?.status}
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <f-text-field
            name="id"
            label=${t('Id')}
            disabled
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            type="date"
            name="date"
            label=${t('Date')}
            disabled
          ></f-text-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <x-customer-field
            name="customer"
            label=${t('Customer')}
            disabled
          ></x-customer-field>
        </div>

        <div class="col">
          <f-select-field
            name="customer_type"
            label=${t('Type')}
            disabled
            @mutate=${this.onCustomerTypeMutate}
          >
            <option value=""></option>
            <option value="partner"> Partner </option>
            <option value="retail"> Retail </option>
          </f-select-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <x-payment-term-field
            name="payment_term"
            label=${t('Payment Term')}
            required
          ></x-payment-term-field>
        </div>

        <div class="col">
          <f-text-field
            name="project"
            label=${t('Project')}
          ></f-text-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <x-quotation-lines
            name="lines"
            label=${t('Lines')}
            .customerType=${this.customerType}
            required
          ></x-quotation-lines>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <f-number-field
            name="discount"
            label=${t('Discount')}
          ></f-number-field>
        </div>
      </div>

      <div class="mb-3">
        <div class="d-flex">
          <div class="flex-grow-1"></div>
          <div class="w-50">
            <div class="d-flex">
              <div class="flex-grow-1">
                ${t('Sub total')}
              </div>
              <div>
                ${formatDecimal(this.value ? calcSubTotal(this.value) : 0)}
              </div>
            </div>

            <div class="d-flex">
              <div class="flex-grow-1">
                ${t('Discount')}
              </div>
              <div>
                ${formatDecimal(this.value?.discount ?? 0)}
              </div>
            </div>

            <div class="d-flex">
              <div class="flex-grow-1">
                ${t('VAT')}
              </div>
              <div>
                ${formatDecimal(this.value ? calcVat(this.value) : 0)}
              </div>
            </div>

            <div class="d-flex fw-bold">
              <div class="flex-grow-1">
                ${t('Total')}
              </div>
              <div>
                ${formatDecimal(this.value ? calcTotal(this.value) : 0)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <x-employee-field
            name="sales_person"
            label=${t('Sales person')}
          ></x-employee-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <f-textarea-field
            name="notes"
            label=${t('Notes')}
          ></f-textarea-field>
        </div>
      </div>
    `;
  }

  private async onWinClick() {
    if (!this.value) {
      return;
    }

    this.value = {
      ...this.value,
      status: 'won',
      closed_time: new Date(),
    };

    await this.requestSubmit();
  }

  private async onLoseClick() {
    if (!this.value) {
      return;
    }

    this.value = {
      ...this.value,
      status: 'lost',
      closed_time: new Date(),
    };

    await this.requestSubmit();
  }

  private async onPrintClick() {
    if (!this.value) {
      return;
    }

    const result = await this.requestSubmit();
    if (!result) {
      return;
    }

    if (!this.value.payment_term) {
      throw new Error('invalid payment term');
    }

    const print = new QuotationPrint();
    const customer = await this.client.request(readItem('customer', this.value.customer));
    const sales = await this.client.request(readItem('employee', this.value.sales_person));
    const paymentTerm = await this.client.request(readItem('payment_term', this.value.payment_term));

    print.quotation = {
      ...this.value,
      customerName: customer.name,
      customerAddress: customer.address,
      salesName: sales.name,
      paymentTermLabel: paymentTerm.name,
    };

    // await print.preview();
    await print.print();
  }

  private onCustomerTypeMutate(evt: Event) {
    this.customerType = (evt.target as HTMLInputElement).value;
  }

  protected async load(): Promise<Quotation | undefined> {
    const quotation = await this.client.request<Quotation>(
      readItem('quotation', this.router.ctx.params.id, {
        fields: ['*', 'lines.*'],
      }),
    );
    quotation.lines?.sort((a, b) => a.order - b.order);

    this.customerType = quotation.customer_type;

    return quotation;
  }

  protected async submit(value: Quotation) {
    const quotation = reorderQuotationLines(value);
    const result = await super.submit(quotation);
    return result;
  }
}
