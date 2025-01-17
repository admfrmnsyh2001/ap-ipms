import { readItems } from '@directus/sdk';
import { LookupField } from '@lib/fields/LookupField.js';
import { directusClient } from '@stores/directusClient.js';
import { customElement, property } from 'lit/decorators.js';

@customElement('a-dlookup-field')
export class DirectusLookupField extends LookupField {
  @property()
  protected collection = '';

  protected lookup = async (q: string): Promise<Record<string, unknown>[]> => {
    const result = await directusClient.request(
      readItems(this.collection, {
        search: q,
      }),
    );
    return result;
  };
}
