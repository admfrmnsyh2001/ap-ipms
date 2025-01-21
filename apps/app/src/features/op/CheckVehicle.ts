import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { t } from '@stores/i18n.js';
import { OpPage } from './OpPage.js';
import { CardReader } from './CardReader.js';
import { directusClient } from '@stores/directusClient.js';
import { readItems } from '@directus/sdk';
import { Toast } from '@lib/components/Toast.js';
import './AdminImg.js';
import './DirectusImageField.js';
import '@lib/fields/RecordField.js';
import { RecordField } from '@lib/fields/RecordField.js';
import { CheckSession } from './CheckSession.js';
import './CheckStatus.js';
import { checkRegistry } from './stores/checkRegistry.js';

@customElement('op-check-vehicle')
export class CheckVehicle extends OpPage {
  protected pageTitle = t('Check Vehicle');

  private reader = new CardReader((v) => this.onScanSticker(v));

  @state()
  private session: CheckSession = new CheckSession();

  connectedCallback(): void {
    super.connectedCallback();

    this.reader.open();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();

    this.reader.close();
  }

  protected renderContent() {
    return html`
      <div class="container">
        <op-check-status .session=${this.session}></op-check-status>

        ${this.renderDetail()}
        ${this.renderForm()}

        <div class="mt-5 mb-3">
          <button
            class="btn btn-secondary btn-lg w-100"
            @click=${() => this.router.push('/op')}
          >
            ${t('Close')}
          </button>
        </div>
      </div>
    `;
  }

  private renderDetail() {
    if (!this.session.vehicle) {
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
          <op-admin-img .key=${this.session.vehicle.photo}></op-admin-img>
        </div>

        <div class="col-6">
          <div class="mb-3 ">
            <label> ${t('License Plate')} </label>
            <div> ${this.session.vehicle.license_plate} </div>
          </div>

          <div class="mb-3 ">
            <label> ${t('Organization')} </label>
            <div> ${this.session.organization?.name} </div>
          </div>

          <div class="mb-3 ">
            <label> ${t('Type')} </label>
            <div> ${this.session.vehicle.type} </div>
          </div>

          <div class="mb-3 ">
            <label> ${t('Color')} </label>
            <div> ${this.session.vehicle.color} </div>
          </div>

          <div class="mb-3 ">
            <label> ${t('Valid Period')} </label>
            <div>
              <span>
                ${this.session.vehicle.valid_from}
                to
                ${this.session.vehicle.valid_to}
              </span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderForm() {
    if (!this.session.vehicle) {
      return;
    }

    if (this.session.vehicleStatus !== 'ok') {
      return html`
        <form @submit=${this.onFormSubmit}>
          <f-record-field>
            <div class="mb-3">
              <op-image-field
                name="document"
                label=${t('Attached Document')}
                required
              ></op-image-field>
            </div>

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
              <button type="submit" class="btn btn-warning btn-lg w-100"> ${t('Need Approval')} </button>
            </div>
          </div>
        </form>
      `;
    }

    return html`
      <form @submit=${this.onFormSubmit}>
        <f-record-field>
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

  private onFormSubmit(evt: Event) {
    evt.preventDefault();

    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    const record = RecordField.of<any>(evt.target);

    if (!record.validate()) {
      return;
    }

    const model = record.value;
    if (!model) {
      return;
    }

    this.session = this.session.checkVehicle({
      document: model.document,
      evidence_1: model.evidence_1,
      evidence_2: model.evidence_2,
    });

    checkRegistry.set(this.session);

    this.router.push('/op/check/driver');
  }

  private renderStatus() {
    const status = this.session.vehicleStatus;
    if (!status || status === 'unknown') {
      return;
    }

    if (status === 'ok') {
      return html`
        <span class="badge text-bg-success">${status}</span>
      `;
    }

    return html`
      <span class="badge text-bg-danger">${status}</span>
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
      return;
    }

    const row = rows[0];

    this.session = this.session.setVehicle({
      id: row.id,
      photo: row.photo,
      license_plate: row.license_plate,
      organization: row.organization,
      type: row.type,
      color: row.color,
      valid_from: row.valid_from,
      valid_to: row.valid_to,
    });
  }
}
