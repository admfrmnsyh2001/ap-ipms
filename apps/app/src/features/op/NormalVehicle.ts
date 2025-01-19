import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { t } from '@stores/i18n.js';
import { OpPage } from './OpPage.js';
import scanDriverImg from '@stores/img/scan-driver.png';
import { normal } from './stores/normal.js';
import { CardReader } from './CardReader.js';
import { directusClient } from '@stores/directusClient.js';
import { readItems } from '@directus/sdk';
import { Toast } from '@lib/components/Toast.js';
import './AdminImg.js';
import './DirectusImageField.js';
import '@lib/fields/RecordField.js';
import { RecordField } from '@lib/fields/RecordField.js';
import { auth } from '@stores/auth.js';
import { device } from '@stores/device.js';
import { ApprovalSender } from './ApprovalSender.js';

interface Vehicle {
  id: number;
  photo: string;
  license_plate: string;
  organization: {
    id: number;
    name: string;
  };
  type: string;
  color: string;
  valid_from: string;
  valid_to: string;
  status: string;
}

@customElement('op-normal-vehicle')
export class NormalVehicle extends OpPage {
  protected pageTitle = t('Normal');

  private reader = new CardReader((v) => this.onScanSticker(v));

  @state()
  private vehicle?: Vehicle;

  @state()
  private status = 'checking';

  connectedCallback(): void {
    super.connectedCallback();

    normal.reset();

    this.reader.open();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();

    this.reader.close();
  }

  protected renderContent() {
    return html`
      <style>
        .data-row label {
          color: grey;
        }
      </style>

      <div class="container">
        <h1>
          ${t('Normal')}
        </h1>

        <h5 class="mb-3">
          ${t('Clearance Status')}: ${this.renderClearanceStatus()}
        </h5>

        <div class="row mb-3">
          <div class="col">
            <div class="text-bg-success rounded d-flex flex-column justify-content-center text-center p-3">
              <div class="mb-3">
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M60 80V72H72V60H80V74C80 75.6 79.2 76.8 78 78C76.8 79.2 75.2 80 74 80H60ZM20 80H6C4.4 80 3.2 79.2 2 78C0.8 76.8 0 75.2 0 74V60H8V72H20V80ZM60 0H74C75.6 0 76.8 0.8 78 2C79.2 3.2 80 4.4 80 6V20H72V8H60V0ZM20 0V8H8V20H0V6C0 4.4 0.8 3.2 2 2C3.2 0.8 4.4 0 6 0H20ZM68 36H12V44H68V36Z" fill="white"/>
                <path d="M20.5556 34.125L24.7222 22.0312H55.2778L59.4444 34.125M55.2778 47.5625C54.1727 47.5625 53.1129 47.1378 52.3315 46.3818C51.5501 45.6258 51.1111 44.6004 51.1111 43.5312C51.1111 42.4621 51.5501 41.4367 52.3315 40.6807C53.1129 39.9247 54.1727 39.5 55.2778 39.5C56.3828 39.5 57.4426 39.9247 58.2241 40.6807C59.0055 41.4367 59.4444 42.4621 59.4444 43.5312C59.4444 44.6004 59.0055 45.6258 58.2241 46.3818C57.4426 47.1378 56.3828 47.5625 55.2778 47.5625ZM24.7222 47.5625C23.6172 47.5625 22.5573 47.1378 21.7759 46.3818C20.9945 45.6258 20.5556 44.6004 20.5556 43.5312C20.5556 42.4621 20.9945 41.4367 21.7759 40.6807C22.5573 39.9247 23.6172 39.5 24.7222 39.5C25.8273 39.5 26.8871 39.9247 27.6685 40.6807C28.4499 41.4367 28.8889 42.4621 28.8889 43.5312C28.8889 44.6004 28.4499 45.6258 27.6685 46.3818C26.8871 47.1378 25.8273 47.5625 24.7222 47.5625ZM59.2222 20.6875C58.6667 19.1288 57.1111 18 55.2778 18H24.7222C22.8889 18 21.3333 19.1288 20.7778 20.6875L15 36.8125V58.3125C15 59.0253 15.2927 59.7088 15.8136 60.2128C16.3345 60.7169 17.0411 61 17.7778 61H20.5556C21.2923 61 21.9988 60.7169 22.5197 60.2128C23.0407 59.7088 23.3333 59.0253 23.3333 58.3125V55.625H56.6667V58.3125C56.6667 59.0253 56.9593 59.7088 57.4803 60.2128C58.0012 60.7169 58.7077 61 59.4444 61H62.2222C62.9589 61 63.6655 60.7169 64.1864 60.2128C64.7073 59.7088 65 59.0253 65 58.3125V36.8125L59.2222 20.6875Z" fill="white"/>
                </svg>
              </div>

              <div>
                ${t('Scan Vehicle')}
              </div>
            </div>
          </div>
          
          <div class="col">
            <div class="text-bg-secondary rounded d-flex flex-column justify-content-center text-center p-3">
              <div class="mb-3">
                <img src=${scanDriverImg} alt="" width="80">
              </div>

              <div>
                ${t('Scan Driver')}
              </div>
            </div>
          </div>
        </div>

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
    if (!this.vehicle) {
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
          <op-admin-img .key=${this.vehicle.photo}></op-admin-img>
        </div>

        <div class="col-6">
          <div class="mb-3 data-row">
            <label> ${t('License Plate')} </label>
            <div> ${this.vehicle.license_plate} </div>
          </div>

          <div class="mb-3 data-row">
            <label> ${t('Organization')} </label>
            <div> ${this.vehicle.organization.name} </div>
          </div>

          <div class="mb-3 data-row">
            <label> ${t('Type')} </label>
            <div> ${this.vehicle.type} </div>
          </div>

          <div class="mb-3 data-row">
            <label> ${t('Color')} </label>
            <div> ${this.vehicle.color} </div>
          </div>

          <div class="mb-3 data-row">
            <label> ${t('Valid Period')} </label>
            <div>
              <span ?hidden=${!this.vehicle.valid_from || !this.vehicle.valid_to}>
                ${this.vehicle.valid_from}
                to
                ${this.vehicle.valid_to}
              </span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderForm() {
    if (!this.vehicle) {
      return;
    }

    if (this.vehicle.status !== 'ok') {
      return html`
        <form @submit=${this.onNeedApprovalFormSubmit}>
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
      <form @submit=${this.onNormalFormSubmit}>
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

  private async onNeedApprovalFormSubmit(evt: Event) {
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

    if (!this.vehicle) {
      throw new Error('invalid vehicle');
    }

    const user = auth.claims()?.id;
    if (!user) {
      throw new Error('not login');
    }

    this.status = 'need approval';
    Toast.open(t('approval requested'));

    const sender = new ApprovalSender(directusClient, {
      type: 'VehicleExpired',
      checkpoint: device.checkpointId,
      payload: {
        status: this.vehicle.status,
        vehicle: this.vehicle.id,
        check: model,
      },
      created_by: user,
    });

    const result = await sender.send();

    if (result.status === 'rejected') {
      Toast.open('rejected', { variant: 'danger' });
      this.status = 'rejected';
      return;
    }

    normal.checkApproveVehicle({
      organization: this.vehicle.organization.id,
      status: this.vehicle.status,
      vehicle: this.vehicle.id,
      check: {
        evidence_1: model.evidence_1,
        evidence_2: model.evidence_2,
        by: user,
      },
      approval: {
        document: model.document,
        by: result.by,
      },
    });

    this.router.push('/op/normal/driver');
  }

  private onNormalFormSubmit(evt: Event) {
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

    if (!this.vehicle) {
      throw new Error('invalid vehicle');
    }

    const by = auth.claims()?.id as string;
    if (!by) {
      throw new Error('not login');
    }

    normal.checkNormalVehicle({
      status: this.vehicle.status,
      organization: this.vehicle.organization.id,
      vehicle: this.vehicle.id,
      check: { ...model, by },
    });

    this.router.push('/op/normal/driver');
  }

  private renderClearanceStatus() {
    if (this.status === 'clear') {
      return html`
        <span class="badge text-bg-success">
          ${this.status}
        </span>
      `;
    }

    if (this.status === 'rejected') {
      return html`
        <span class="badge text-bg-danger">
          ${this.status}
        </span>
      `;
    }

    return html`
      <span class="badge text-bg-warning">
        ${this.status}
      </span>
    `;
  }

  private renderStatus() {
    if (!this.vehicle) {
      return;
    }

    if (this.vehicle.status === 'ok') {
      return html`
        <span class="badge text-bg-success">${this.vehicle.status}</span>
      `;
    }

    return html`
      <span class="badge text-bg-danger">${this.vehicle.status}</span>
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

    const now = new Date();
    const validTo = new Date(`${rows[0].valid_to}T23:59:59`);
    const status = now > validTo ? 'expired' : 'ok';

    this.vehicle = {
      ...(rows[0] as Vehicle),
      status,
    };
  }
}
