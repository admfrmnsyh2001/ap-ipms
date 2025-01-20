import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@lib/fields/TextField.js';
import '@lib/fields/TextareaField.js';
import './DirectusLookupField.js';
import { CrudForm } from './CrudForm.js';
import { numeric } from '@lib/fields/rules.js';

@customElement('a-temp-add')
export class TempAdd extends CrudForm {
  protected collection = 'temp';

  protected renderLayout(): unknown {
    return html`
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
            name="organization"
            label=${t('Organization')}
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
          <a-dfile-field
            name="document"
            label=${t('Document')}
            accept="image/*"
            preview
            required
          ></a-dfile-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="bus"
            label=${t('Bus')}
            .rules=${[numeric()]}
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            name="truck"
            label=${t('Truck')}
            .rules=${[numeric()]}
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="car"
            label=${t('Car')}
            .rules=${[numeric()]}
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            name="motorcycle"
            label=${t('Motorcycle')}
            .rules=${[numeric()]}
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="other"
            label=${t('Other')}
            .rules=${[numeric()]}
          ></f-text-field>
        </div>
      </div>


      <div class="row mb-3">
        <div class="col">
          <f-text-field
            type="date"
            name="start_date"
            label=${t('Start Date')}
            required
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            type="date"
            name="end_date"
            label=${t('End Date')}
            required
          ></f-text-field>
        </div>
      </div>
    `;
  }
}
