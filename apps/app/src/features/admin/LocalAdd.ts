import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@lib/fields/TextField.js';
import '@lib/fields/TextareaField.js';
import './DirectusLookupField.js';
import { CrudForm } from './CrudForm.js';

@customElement('a-local-add')
export class LocalAdd extends CrudForm {
  protected pageTitle = t('Add Local');
  protected collection = 'local';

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
          ></f-text-field>
        </div>
      </div>
    `;
  }
}
