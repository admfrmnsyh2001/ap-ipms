import { readItems } from '@directus/sdk';
import { directusClient } from '@stores/directusClient.js';

export interface QuotationNoteLine {
  kind: 'note';
  order: number;
  value: string;
}

export interface QuotationSectionLine {
  kind: 'section';
  order: number;
  value: string;
}

export interface QuotationProductLine {
  kind: 'product';
  order: number;
  value: string;
  product: string;
  quantity: number;
  uom: string;
  price: number;
  vat: boolean;
}

export type QuotationLine = QuotationSectionLine | QuotationProductLine | QuotationNoteLine;

export function isQuotationProductLine(line: unknown): line is QuotationProductLine {
  return (line as { kind: string }).kind === 'product';
}

export interface Quotation {
  id: string;
  customer: string;
  customer_type: string;
  date: string;
  lines: QuotationLine[];
  notes: string;
  sales_person: string;
  status: string;
  created_time: Date;
  closed_time: Date;
  discount?: number;
  payment_term?: number;
  project?: string;
}

export function reorderQuotationLines(quotation: Quotation) {
  if (!quotation.lines) {
    return quotation;
  }

  quotation.lines.forEach((line, index) => {
    line.order = index + 1;
  });

  return quotation;
}

export async function nextQuotationIdByDate(date: string) {
  const splitted = date.split('-');
  const prefix = `SQ.${splitted[0]}.${splitted[1]}.`;

  const [lastQuotation] = await directusClient.request<Quotation[]>(
    readItems('quotation', {
      limit: 1,
      sort: '-created_time',
      filter: {
        id: { _starts_with: prefix },
      },
    }),
  );

  if (!lastQuotation) {
    return `${prefix}000001`;
  }

  const nextOrder = Number(lastQuotation.id.split('.').pop()) + 1;
  return prefix + nextOrder.toString().padStart(6, '0');
}

export function calcSubTotal(quotation: Partial<Quotation>) {
  if (!quotation.lines) {
    return 0;
  }

  let result = 0;

  for (const line of quotation.lines) {
    if (isQuotationProductLine(line)) {
      const amount = line.price * line.quantity;
      result += amount;
    }
  }

  return result;
}

export function calcVat(quotation: Partial<Quotation>) {
  if (!quotation.lines) {
    return 0;
  }

  let result = 0;

  for (const line of quotation.lines) {
    if (isQuotationProductLine(line) && line.vat) {
      const amount = line.price * line.quantity;
      result += amount;
    }
  }

  const discount = quotation.discount ?? 0;
  result = result - discount;

  return (result * 11) / 100;
}

export function calcTotal(quotation: Partial<Quotation>) {
  const discount = quotation.discount ?? 0;
  return calcSubTotal(quotation) - discount + calcVat(quotation);
}
