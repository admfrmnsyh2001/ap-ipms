import { readItems } from '@directus/sdk';
import { directusClient } from '@stores/directusClient.js';
import { customElement } from 'lit/decorators.js';
import { LookupField } from '@lib/fields/LookupField.js';

@customElement('x-payment-term-field')
export class PaymentTermField extends LookupField {
  protected lookup = async (search: string) => {
    return await directusClient.request(readItems('payment_term', { search }));
  };
}
