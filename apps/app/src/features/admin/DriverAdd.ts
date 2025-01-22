import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@lib/fields/TextField.js';
import '@lib/fields/TextareaField.js';
import './DirectusFileField.js';
import './DirectusLookupField.js';
import { CrudForm } from './CrudForm.js';
import { directusClient } from '@stores/directusClient.js';
import { createItem, updateItem } from '@directus/sdk';

@customElement('a-driver-add')
export class DriverAdd extends CrudForm {
  protected collection = 'driver';

  protected renderLayout(): unknown {
    return html`
      <div class="row mb-3">
        <div class="col">
          <a-dlookup-field
            name="organization"
            label=${t('Organization')}
            collection="organization"
            required
          ></a-dlookup-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="name"
            label=${t('Name')}
            required
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="identity_no"
            label=${t('Identity Number')}
            required
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-textarea-field
            name="address"
            label=${t('Address')}
            required
          ></f-textarea-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <a-dfile-field
            name="photo"
            label=${t('Photo')}
            accept="image/*"
            preview
            required
          ></a-dfile-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            type="date"
            name="valid_from"
            label=${t('Valid From')}
            required
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            type="date"
            name="valid_to"
            label=${t('Valid To')}
            required
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-textarea-field
            name="notes"
            label=${t('Notes')}
          ></f-textarea-field>
        </div>
      </div>
    `;
  }

  // protected async submit(value: Record<string, unknown>): Promise<Record<string, string>> {
  //   function detectBiostarUser(id: number) {
  //     return (Number(id) + 1000).toString();
  //   }

  //   if (this.kind === 'edit') {
  //     if (!value.biostar_user) {
  //       value.biostar_user = detectBiostarUser(value.id as number);
  //     }
  //     return super.submit(value);
  //   }

  //   if (this.kind === 'add') {
  //     const result = await directusClient.request(createItem(this.collection, value));
  //     await directusClient.request(
  //       updateItem(this.collection, result.id, {
  //         biostar_user: detectBiostarUser(result.id),
  //       }),
  //     );
  //     return {};
  //   }

  //   throw new Error('unimplemented');
  // }
}
