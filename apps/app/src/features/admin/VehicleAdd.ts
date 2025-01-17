import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@lib/fields/TextField.js';
import '@lib/fields/TextareaField.js';
import './DirectusLookupField.js';
import { CrudForm } from './CrudForm.js';

@customElement('a-vehicle-add')
export class VehicleAdd extends CrudForm {
  protected pageTitle = t('Add Vehicle');
  protected collection = 'vehicle';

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
            name="license_plate"
            label=${t('License Plate')}
            required
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="type"
            label=${t('Type')}
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            name="color"
            label=${t('Color')}
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            type="date"
            name="valid_from"
            label=${t('Valid From')}
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            type="date"
            name="valid_to"
            label=${t('Valid To')}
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
}
