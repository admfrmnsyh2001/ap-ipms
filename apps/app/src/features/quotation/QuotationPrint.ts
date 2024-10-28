import { Print } from '@lib/components/Print.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import logo from '@stores/img/lumbatech.png?inline';
import bootstrap from 'bootstrap/dist/css/bootstrap.min.css?inline';
import { calcSubTotal, calcTotal, calcVat, type Quotation, type QuotationLine } from './Quotation.js';
import { formatDecimal } from '@lib/formatters/formatDecimal.js';

interface QuotationP extends Quotation {
  customerName: string;
  customerAddress: string;
  salesName: string;
  paymentTermLabel: string;
}

@customElement('x-quotation-print')
export class QuotationPrint extends Print {
  quotation!: QuotationP;

  protected render(): unknown {
    this.pageTitle = this.quotation.id;

    return html`
      <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap" rel="stylesheet">

      <style>
        ${bootstrap};
      </style>

      <style>
        body {
          font-family: 'Roboto', sans-serif;
          font-size: 11pt;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        h1 {
          margin:0;
          font-size: 22pt;
        }

        table {
          font-size: 11pt;
        }

        .logo {
          height: 55pt;
        }

        .border-top-1 {
          border-top: 1pt solid #000;
        }

        .bg-1 {
          background-color: rgb(18, 95, 174);
          color: #fff;
        }

        .bg-1 > * {
          color: #fff;
        }

        .bg-2 {
          background-color: rgb(31, 134, 210);
          color: #fff;
        }

        .bg-2 > * {
          color: #fff;
        }

        .bg-3 {
          background-color: rgb(205, 212, 221);
        }

        td {
          vertical-align: top;
        }

        td,
        th,
        .h-space {
          padding-left: 5pt;
          padding-right: 5pt;
        }

        pre {
          font-family: 'Roboto', sans-serif;
          font-size: 11pt;
          overflow: hidden;
          padding: 0;
          margin: 0;
        }
      </style>

      <div class="d-flex mb-3">
        <div class="flex-grow-1">
          <img class="logo" src="${logo}">
        </div>

        <div class="text-end">
          <h1>
            PT LUMBA KARYA ASIA
          </h1>

          <div>
            Jl Zeni AD IIA No 14, Rawajati
            <br>
            Kalibata - Jakarta Selatan 12750
            <br>
            www.lumbatech.com
          </div>
        </div>
      </div>

      <div class="d-flex mb-3">
        <div class="d-flex flex-column" style="width: 55%">
          <div class="fw-bold">
            Kepada
          </div>

          <div class="border-top-1 bg-3 h-space flex-grow-1">
            <div class="fw-bold">
              ${this.quotation.customerName}
            </div>
            ${this.renderMultiLine(this.quotation.customerAddress ?? '')}
          </div>
        </div>

        <div class="flex-grow-1"></div>

        <div style="width: 40%">
          <div class="fw-bold">
            Penawaran
          </div>

          <div class="border-top-1 bg-3">
            <table>
              <tr>
                <td> Nomor </td>
                <td style="width: 1px">:</td>
                <td> ${this.quotation.id} </td>
              </tr>
              <tr>
                <td> Tanggal </td>
                <td style="width: 1px">:</td>
                <td> ${this.quotation.date} </td>
              </tr>
              <tr>
                <td> Pembayaran </td>
                <td style="width: 1px">:</td>
                <td> ${this.quotation.paymentTermLabel ?? '-'} </td>
              </tr>
              <tr>
                <td> Project </td>
                <td style="width: 1px">:</td>
                <td> ${this.quotation.project ?? '-'} </td>
              </tr>
            </table>
          </div>
        </div>
      </div>

      <div class="mb-3">
        <table class="w-100">
          <tr class="bg-1">
            <th class="text-end"> No </th>
            <th> Nama Barang / Jasa </th>
            <th class="text-end"> Qty </th>
            <th> Unit </th>
            <th class="text-end"> @Harga </th>
            <th class="text-end"> Total Harga </th>
          </tr>
          ${this.quotation.lines.map((line) => this.renderQuotationLine(line))}
        </table>
      </div>

      <div class="mb-3 d-flex">
        <div style="width: 55%">
          <div class="fw-bold">
            Keterangan
          </div>
          <div class="border-top-1">
            ${this.renderMultiLine(this.quotation.notes ?? '')}
          </div>
          <div class="border-top-1"></div>
        </div>

        <div class="flex-grow-1"></div>

        <div style="width: 40%">
          <table class="bg-3 w-100">
            <tr>
              <td> Sub Total </td>
              <td class="text-end"> ${formatDecimal(calcSubTotal(this.quotation))} </td>
            </tr>
            <tr>
              <td> Discount </td>
              <td class="text-end"> ${formatDecimal(this.quotation.discount ?? 0)} </td>
            </tr>
            <tr>
              <td> PPN (11%) </td>
              <td class="text-end"> ${formatDecimal(calcVat(this.quotation))} </td>
            </tr>
            <tr class="bg-1">
              <td> Total </td>
              <td class="text-end"> ${formatDecimal(calcTotal(this.quotation))} </td>
            </tr>
          </table>
        </div>
      </div>

      <div>
        <div class="d-flex flex-column text-center" style="width: 50%">
          <div>
            Bagian Penjualan,
          </div>
          <div style="height: 66pt"></div>
          <div>
            ${this.quotation.salesName}
          </div>
        </div>
      </div>
    `;
  }

  private renderMultiLine(s: string) {
    return s.split('\n').map(
      (line) => html`
      <pre style="white-space: pre-wrap">${line}</pre>
    `,
    );
  }

  private number = 0;
  private renderQuotationLine(line: QuotationLine) {
    if (line.kind === 'note') {
      return html`
        <tr>
          <td> </td>
          <td colspan="5">
            <p class="m-0" style="white-space: pre-wrap">${line.value}</p>
          </td>
        </tr>
      `;
    }

    if (line.kind === 'section') {
      this.number = 0;
      return html`
        <tr class="bg-2">
          <td> </td>
          <td colspan="5">
            ${line.value}
          </td>
        </tr>
      `;
    }

    const totalPrice = line.quantity * line.price;

    this.number++;
    return html`
      <tr>
        <td class="text-end" style="width: 1px">
          ${this.number}
        </td>
        <td>
          ${line.value}
        </td>
        <td class="text-end" style="width: 1px">
          ${formatDecimal(line.quantity)}
        </td>
        <td style="width: 1px">
          ${line.uom}
        </td>
        <td class="text-end">
          ${formatDecimal(line.price)}
        </td>
        <td class="text-end">
          ${formatDecimal(totalPrice)}
        </td>
      </tr>
    `;
  }
}
