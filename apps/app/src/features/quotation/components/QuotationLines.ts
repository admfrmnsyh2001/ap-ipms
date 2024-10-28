import { Field } from '@lib/fields/Field.js';
import { i18n } from '@stores/i18n.js';
import { css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import '@lib/components/Modal.js';
import '@lib/components/Table.js';
import { QuotationProductForm } from './QuotationProductForm.js';
import { formatDecimal } from '@lib/formatters/formatDecimal.js';
import { InputModal } from '@lib/components/InputModal.js';
import { isQuotationProductLine, type QuotationLine, type QuotationProductLine } from '../Quotation.js';

const t = i18n.createTranslator('app');

@customElement('x-quotation-lines')
export class QuotationLines extends Field<QuotationLine[]> {
  @property({ attribute: false })
  private readonly customerType = '';

  static readonly styles = [
    ...super.styles,

    css`
      c-table::part(line-section) {
        --bs-table-bg: rgb(31, 134, 210);
        --bs-table-color: #fff;
        --bs-table-hover-color: #fff;
        font-weight: bold;
      }

      c-table::part(line-note) {
        --bs-table-bg: #ffffee;
      }
    `,
  ];

  protected renderInput(): unknown {
    return html`
      <div class="form-control ${this.error ? 'is-invalid' : ''}">
        <div class="mb-3">
          <c-table
            sortable
            .items=${this._value}
            .rowPartGenerator=${this.generateRowPart}
            .tailCellRenderer=${this.renderTailCell}
            @sort=${this.onTableSort}
          >
            <c-table-column name="value" label="" width="300" .renderer=${this.renderValueCell}></c-table-column>
            <c-table-column name="quantity" label=${t('$token', 'quantity')} width="90" align="end"
              .renderer=${this.renderNumberCell}></c-table-column>
            <c-table-column name="uom" label=${t('$token', 'uom')} width="90"
              .renderer=${this.renderDefaultCell}></c-table-column>
            <c-table-column name="price" label=${t('$token', 'price')} align="end"
              .renderer=${this.renderNumberCell}></c-table-column>
            <c-table-column name="total_price" label=${t('$token', 'total_price')} align="end"
              .renderer=${this.renderTotalPriceCell}></c-table-column>
          </c-table>
        </div>

        <div class="mb-3">
          <button type="button" class="btn btn-primary"
            @click=${this.onAddSectionClick}
            ?disabled=${!this.customerType}
          >
            ${t('Add Section')}
          </button>

          <button type="button" class="btn btn-primary"
            @click=${this.onAddProductClick}
            ?disabled=${!this.customerType}
          >
            ${t('Add Product')}
          </button>

          <button type="button" class="btn btn-primary"
            @click=${this.onAddNoteClick}
            ?disabled=${!this.customerType}
          >
            ${t('Add Note')}
          </button>
        </div>
      </div>
    `;
  }

  private onTableSort(evt: Event) {
    const newValue = (evt.target as unknown as { items: QuotationLines[] }).items;
    this.updateValue([...newValue]);
  }

  private generateRowPart(item: Record<string, unknown>): string {
    return `line-${item.kind}`;
  }

  private readonly renderValueCell = (item: Record<string, unknown>) => {
    if (isQuotationProductLine(item)) {
      return html`
        <td>
          <div class="text-nowrap text-truncate">
            <button class="btn btn-link p-0 m-0" @click=${(evt: Event) => this.onEditProductClick(evt, item)}>
              ${item.value}
            </button>
          </div>
        </td>
      `;
    }

    if (item.kind === 'note') {
      return html`
        <td style="grid-column: span 5;">
          <p class="m-0" style="white-space: pre-wrap">${item.value}</p>
        </td>
      `;
    }

    return html`
      <td style="grid-column: span 5;">
        <div class="text-nowrap text-truncate">
          ${item.value}
        </div>
      </td>
    `;
  };

  private renderTotalPriceCell(item: Record<string, unknown>) {
    if (item.kind !== 'product') {
      return;
    }

    const price = (item.price as number) ?? 0;
    const quantity = (item.quantity as number) ?? 0;
    const discount = (item.discount as number) ?? 0;
    const totalPrice = price * quantity - discount;

    const renderVat = () => {
      if (!item.vat) {
        return html`
          <span class="text-danger d-inline-block" style="width: 8px"></span>
        `;
      }
      return html`
        <span class="text-danger d-inline-block" style="width: 8px" title="object of VAT">*</span>
      `;
    };

    return html`
      <td>
        <div class="text-nowrap text-truncate text-end">
          ${formatDecimal(totalPrice)}
          ${renderVat()}
        </div>
      </td>
    `;
  }

  private renderDefaultCell(item: Record<string, unknown>, name: string) {
    if (item.kind !== 'product') {
      return;
    }

    return html`
      <td>
        <div class="text-nowrap text-truncate text-start">
          ${item[name]}
        </div>
      </td>
    `;
  }

  private renderNumberCell(item: Record<string, unknown>, name: string) {
    if (item.kind !== 'product') {
      return;
    }

    return html`
      <td>
        <div class="text-nowrap text-truncate text-end">
          ${formatDecimal((item[name] as number) ?? 0)}
        </div>
      </td>
    `;
  }

  private readonly renderTailCell = <T extends QuotationLine>(item: T) => {
    return html`
      <td>
        <button class="btn btn-link p-0"
          title=${t('Remove')}
          @click=${() => this.removeLine(item)}
        >
          <span class="bi bi-trash text-danger"></span>
        </button>
      </td>
    `;
  };

  private async onAddSectionClick() {
    const result = await InputModal.show(t('Section'));
    if (!result) {
      return;
    }

    this.addLine({
      kind: 'section',
      order: 0,
      value: result,
    });
  }

  private async onEditProductClick(evt: Event, item: QuotationProductLine) {
    evt.preventDefault();

    if (!this.value) {
      return;
    }

    const form = new QuotationProductForm();
    form.value = item;
    form.customerType = this.customerType;

    const result = await form.show();
    if (!result) {
      throw new Error('invalid quotation line');
    }

    const index = this.value.indexOf(item);
    this.value[index] = { ...result };
    this.value = [...this.value];
  }

  private async onAddProductClick() {
    const form = new QuotationProductForm();
    form.customerType = this.customerType;

    const result = await form.show();
    if (!result) {
      return;
    }

    this.addLine(result);
  }

  private async onAddNoteClick() {
    const result = await InputModal.show(t('Note'));
    if (!result) {
      return;
    }

    this.addLine({
      kind: 'note',
      order: 0,
      value: result,
    });
  }

  private addLine(line: QuotationLine) {
    const newValue = this.value ?? [];
    newValue.push(line);

    this.updateValue([...newValue]);
  }

  private removeLine(line: QuotationLine) {
    if (!this.value) {
      return;
    }

    const newValue = this.value.filter((v) => v !== line);
    if (this.value.length === newValue.length) {
      return;
    }

    this.updateValue(newValue.length ? newValue : null);
  }
}
