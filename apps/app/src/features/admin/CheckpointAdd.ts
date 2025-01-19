import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@lib/fields/TextField.js';
import '@lib/fields/TextareaField.js';
import '@lib/fields/SelectField.js';
import './DirectusLookupField.js';
import { CrudForm } from './CrudForm.js';

@customElement('a-checkpoint-add')
export class CheckpointAdd extends CrudForm {
  protected collection = 'checkpoint';

  protected renderLayout(): unknown {
    return html`
      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="id"
            label=${t('ID')}
            required
          ></f-text-field>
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
          <a-dlookup-field
            name="local"
            label=${t('Local')}
            collection="local"
            required
          ></a-dlookup-field>
        </div>

        <div class="col">
          <f-select-field
            name="type"
            label=${t('Type')}
            required
          >
            <option value="">--</option>
            <option value="in">in</option>
            <option value="out">out</option>
          </f-select-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="rb_ip"
            label=${t('Roadblocker Controller IP')}
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="ac_device_id"
            label=${t('Access Control Device ID')}
          ></f-text-field>
        </div>
      </div>
    `;
  }
}
