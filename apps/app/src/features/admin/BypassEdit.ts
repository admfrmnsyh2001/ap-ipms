import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@lib/fields/TextField.js';
import '@lib/fields/TextareaField.js';
import './DirectusFileField.js';
import { CrudForm } from './CrudForm.js';
import { auth } from '@stores/auth.js';

@customElement('a-bypass-edit')
export class BypassEdit extends CrudForm {
  protected collection = 'bypass';

  async routeCallback(): Promise<void> {
    await super.routeCallback();
    this.pageTitle = t('Bypass Report');
  }

  protected renderLayout(): unknown {
    return html`
      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="checkpoint"
            label=${t('Checkpoint')}
            disabled
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            name="biostar_user"
            label=${t('Biostar User')}
            disabled
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            name="occurred_at"
            label=${t('Occurred At')}
            disabled
          ></f-text-field>
        </div>
      </div>
        
      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="title"
            label=${t('Title')}
            required
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-textarea-field
            name="description"
            label=${t('Description')}
            required
          ></f-textarea-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="bus"
            label=${t('Bus')}
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="truck"
            label=${t('Truck')}
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="car"
            label=${t('Car')}
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="motorcycle"
            label=${t('Motorcycle')}
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="other"
            label=${t('Other')}
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <a-dfile-field
            name="evidence_1"
            label=${t('Evidence 1')}
            accept="image/*"
            preview
            required
          ></a-dfile-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <a-dfile-field
            name="evidence_2"
            label=${t('Evidence 2')}
            accept="image/*"
            preview
            required
          ></a-dfile-field>
        </div>
      </div>
    `;
  }

  protected submit(value: Record<string, unknown>): Promise<Record<string, string>> {
    value.reported_by = auth.claims()?.id ?? '';
    value.reported_at = new Date();

    return super.submit(value);
  }
}
