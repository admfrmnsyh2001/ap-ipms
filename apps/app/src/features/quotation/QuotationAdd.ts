import { customElement, state } from 'lit/decorators.js';
import { html } from 'lit';
import '@lib/fields/TextField.js';
import '@lib/fields/SelectField.js';
import '@lib/fields/TextareaField.js';
import { i18n } from '@stores/i18n.js';
import { DirectusAdd } from '@lib/fw/directus/DirectusAdd.js';
import './components/CustomerField.js';
import './components/EmployeeField.js';
import './components/QuotationLines.js';
import {
  calcSubTotal,
  calcTotal,
  calcVat,
  nextQuotationIdByDate,
  type Quotation,
  reorderQuotationLines,
} from './Quotation.js';
import { formatDecimal } from '@lib/formatters/formatDecimal.js';
import './components/PaymentTermField.js';

const t = i18n.createTranslator('app');

@customElement('x-quotation-add')
export class QuotationAdd extends DirectusAdd<Quotation> {
  protected collection = 'quotation';

  @state()
  private customerType = '';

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

        <div class="col">
          <f-text-field
            type="date"
            name="date"
            label=${t('Date')}
            required
          ></f-text-field>
        </div>
      </div>

      <div class="mb-3 row">
        <div class="col">
          <x-customer-field
            name="customer"
            label=${t('Customer')}
            required
          ></x-customer-field>
        </div>

        <div class="col">
          <f-select-field
            name="customer_type"
            label=${t('Type')}
            required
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

  private onCustomerTypeMutate(evt: Event) {
    this.customerType = (evt.target as HTMLInputElement).value;
  }

  protected async submit(value: Quotation) {
    const quotation = reorderQuotationLines(value);
    if (!quotation.id) {
      quotation.id = await nextQuotationIdByDate(quotation.date);
    }
    quotation.status = 'created';
    quotation.created_time = new Date();
    const result = await super.submit(quotation);
    return result;
  }
}
