import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@lib/fields/TextField.js';
import '@lib/fields/TextareaField.js';
import './DirectusFileField.js';
import './DirectusLookupField.js';
import { CrudForm } from './CrudForm.js';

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

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="biostar_user"
            label=${t('Biostar User')}
            disabled
          ></f-text-field>
        </div>
      </div>
    `;
  }
}
