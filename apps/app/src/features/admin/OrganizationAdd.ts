import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@lib/fields/TextField.js';
import '@lib/fields/TextareaField.js';
import { CrudForm } from './CrudForm.js';

@customElement('a-organization-add')
export class OrganizationAdd extends CrudForm {
  protected pageTitle = t('Add Organization');
  protected collection = 'organization';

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
            name="contact_person"
            label=${t('Contact Person')}
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="phone"
            label=${t('Phone')}
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            name="email"
            label=${t('Email')}
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-textarea-field
            name="address"
            label=${t('Address')}
          ></f-textarea-field>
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
