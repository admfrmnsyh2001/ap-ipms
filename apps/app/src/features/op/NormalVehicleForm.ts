import { t } from '@stores/i18n.js';
import { html, LitElement } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { CardReader } from './CardReader.js';
import { directusClient } from '@stores/directusClient.js';
import { readItems } from '@directus/sdk';
import { Toast } from '@lib/components/Toast.js';
import './AdminImg.js';
import './DirectusImageField.js';
import '@lib/fields/RecordField.js';
import { RecordField } from '@lib/fields/RecordField.js';

interface Vehicle {
  photo: string;
  license_plate: string;
  organization: {
    id: string;
    name: string;
  };
  type: string;
  color: string;
  valid_from: string;
  valid_to: string;
  status: string;
}

interface VehicleCheck {
  evidence_1: string;
  evidence_2: string;
}

export interface VehicleForm {
  vehicle: Vehicle;
  check?: VehicleCheck;
}

@customElement('op-normal-vehicle-form')
export class NormalVehicleForm extends LitElement {
  @property({ attribute: false })
  protected value?: VehicleForm;

  @state()
  private reader = new CardReader((v) => this.onScanSticker(v));

  connectedCallback(): void {
    super.connectedCallback();

    this.reader.open();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.reader.close();
  }

  protected render(): unknown {
    return html`
      <style>
        .data-row label {
          color: grey;
        }

      </style>

      ${this.renderVehicle()}

      ${this.renderOkForm()}
    `;
  }

  private renderOkForm() {
    if (!this.value) {
      return;
    }

    return html`
      <form @submit=${this.onOkFormSubmit}>
        <f-record-field @mutate=${this.onOkFormMutate}>
          <div class="mb-3">
            <op-image-field
              name="evidence_1"
              label=${t('Evidence 1')}
              required
            ></op-image-field>
          </div>

          <div class="mb-3">
            <op-image-field
              name="evidence_2"
              label=${t('Evidence 2')}
              required
            ></op-image-field>
          </div>
        </f-record-field>

        <div class="mb-3 row">
          <div class="col">
            <button type="submit" class="btn btn-success btn-lg w-100"> ${t('Next')} </button>
          </div>
        </div>
      </form>
    `;
  }

  private onOkFormSubmit(evt: Event) {
    evt.preventDefault();

    const record = RecordField.of<VehicleCheck>(evt.target);

    if (!record.validate()) {
      return;
    }

    const model = record.value;
    if (!model) {
      return;
    }

    this.value = {
      ...(this.value as VehicleForm),
      check: model,
    };

    this.dispatchEvent(
      new CustomEvent('mutate', {
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onOkFormMutate(evt: Event) {
    evt.stopImmediatePropagation();
  }

  private renderVehicle() {
    if (!this.value) {
      return html`
        <div class="alert alert-warning" role="alert">
          ${t('Please scan vehicle sticker to retrieve vehicle data.')}
        </div>

      `;
    }
    return html`
      <h5 class="mb-3">
        ${t('Vehicle Status')}: ${this.renderStatus()}
      </h5>

      <div class="row mb-3">
        <div class="col-6">
          <op-admin-img .key=${this.value?.vehicle.photo}></op-admin-img>
        </div>

        <div class="col-6">
          <div class="mb-3 data-row">
            <label>
              ${t('License Plate')}
            </label>
            <div>
              ${this.value?.vehicle.license_plate}
            </div>
          </div>

          <div class="mb-3 data-row">
            <label>
              ${t('Organization')}
            </label>
            <div>
              ${this.value?.vehicle.organization.name}
            </div>
          </div>

          <div class="mb-3 data-row">
            <label>
              ${t('Type')}
            </label>
            <div>
              ${this.value?.vehicle.type}
            </div>
          </div>

          <div class="mb-3 data-row">
            <label>
              ${t('Color')}
            </label>
            <div>
              ${this.value?.vehicle.color}
            </div>
          </div>

          <div class="mb-3 data-row">
            <label>
              ${t('Valid Period')}
            </label>
            <div>
              <span ?hidden=${!this.value}>
                ${this.value?.vehicle.valid_from}
                to
                ${this.value?.vehicle.valid_to}
              </span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderStatus() {
    if (this.value?.vehicle.status === 'expired') {
      return html`
        <span class="badge text-bg-danger">${this.value.vehicle.status}</span>
      `;
    }

    if (this.value?.vehicle.status === 'ok') {
      return html`
        <span class="badge text-bg-success">${this.value.vehicle.status}</span>
      `;
    }

    return html`
      <span class="badge text-bg-secondary">${this.value?.vehicle.status ?? 'unknown'}</span>
    `;
  }

  private async onScanSticker(sticker: string) {
    const rows = await directusClient.request(
      readItems('vehicle', {
        fields: ['*', 'organization.id', 'organization.name'],
        filter: {
          sticker,
        },
      }),
    );

    if (rows.length !== 1) {
      Toast.error(t('invalid vehicle sticker'));
    }

    const now = new Date();
    const validTo = new Date(`${rows[0].valid_to}T23:59:59`);
    const status = now > validTo ? 'expired' : 'ok';

    const vehicle = {
      ...rows[0],
      status,
    } as Vehicle;

    this.value = { vehicle };
  }

  protected createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }
}
