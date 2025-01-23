import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { t } from '@stores/i18n.js';
import { OpPage } from './OpPage.js';
import { checkRegistry } from './stores/checkRegistry.js';
import { directusClient } from '@stores/directusClient.js';
import { createItem, readItems } from '@directus/sdk';
import { Toast } from '@lib/components/Toast.js';
import './AdminImg.js';
import './DirectusImageField.js';
import '@lib/fields/RecordField.js';
import { RecordField } from '@lib/fields/RecordField.js';
import { FaceRecognizer } from './FaceRecognizer.js';
import { device } from '@stores/device.js';
import { auth } from '@stores/auth.js';
import './CheckStatus.js';
import type { CheckSession } from './CheckSession.js';

@customElement('op-check-driver')
export class CheckDriver extends OpPage {
  protected pageTitle = t('Check Driver');

  private faceRecognizer?: FaceRecognizer;

  @state()
  private session!: CheckSession;

  connectedCallback(): void {
    super.connectedCallback();

    try {
      this.session = checkRegistry.get();
    } catch (err) {
      Toast.error(err);
      this.router.replace('/op');
      return;
    }

    this.faceRecognizer = new FaceRecognizer(directusClient, device.checkpointId, (v) => this.onScanFace(v));
    this.faceRecognizer.start();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.faceRecognizer?.stop();
  }

  private async onScanFace(biostarUser: string) {
    const rows = await directusClient.request(
      readItems('driver', {
        filter: {
          biostar_user: biostarUser,
        },
      }),
    );

    if (rows.length !== 1) {
      Toast.error(t('invalid unregistered face'));
      return;
    }

    const row = rows[0];

    this.session = this.session.setDriver({
      id: row.id,
      identity_no: row.identity_no,
      name: row.name,
      photo: row.photo,
      organization: row.organization,
      valid_from: row.valid_from,
      valid_to: row.valid_to,
    });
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
    if (!this.session.driver) {
      return html`
        <div class="alert alert-warning" role="alert">
          ${t('Ask driver to perform face recognition through the device.')}
        </div>
      `;
    }

    return html`
      <h5 class="mb-3">
        ${t('Driver Status')}: ${this.renderStatus()}
      </h5>

      <div class="row mb-3">
        <div class="col-6">
          <op-admin-img .key=${this.session.driver.photo}></op-admin-img>
        </div>

        <div class="col-6">
          <div class="mb-3">
            <label> ${t('Organization')} </label>
            <div> ${this.session.organization?.name} </div>
          </div>

          <div class="mb-3">
            <label> ${t('Identity No')} </label>
            <div> ${this.session.driver.identity_no} </div>
          </div>

          <div class="mb-3">
            <label> ${t('Name')} </label>
            <div> ${this.session.driver.name} </div>
          </div>

          <div class="mb-3">
            <label> ${t('Valid Period')} </label>
            <div>
              <span>
                ${this.session.driver.valid_from} to ${this.session.driver.valid_to}
              </span>
            </div>
          </div>
        </div>
      </div>

    `;
  }

  private renderForm() {
    if (!this.session.driver) {
      return;
    }

    if (this.session.driverStatus === 'ok') {
      return html`
        <div class="mb-3 row">
          <div class="col">
            <button type="button" class="btn ${this.session.clearanceStatus === 'cleared' ? 'btn-success' : 'btn-warning'} btn-lg w-100" @click=${this.onNextClick}>
              ${this.session.clearanceStatus === 'cleared' ? t('Next') : t('Need Approval')}
            </button>
          </div>
        </div>
      `;
    }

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
        </f-record-field>

        <div class="mb-3 row">
          <div class="col">
            <button type="submit" class="btn ${this.session.clearanceStatus === 'cleared' ? 'btn-success' : 'btn-warning'} btn-lg w-100"> 
              ${this.session.clearanceStatus === 'cleared' ? t('Next') : t('Need Approval')} 
            </button>
          </div>
        </div>
      </form>
    `;
  }

  private async onNextClick(evt: Event) {
    evt.stopImmediatePropagation();

    const user = auth.claims()?.id;
    if (!user) {
      throw new Error('not login');
    }

    try {
      this.session = this.session.checkDriver({});

      await this.finalize();
    } catch (err) {
      console.error('err', err);
      Toast.error(err);
    }
  }

  private async finalize() {
    if (this.session.clearanceStatus === 'cleared') {
      if (!this.session.vehicle || !this.session.organization || !this.session.driver) {
        throw new Error('invalid data');
      }

      const user = auth.claims()?.id;
      if (!user) {
        throw new Error('not login');
      }

      await directusClient.request(
        createItem('cpevent', {
          name: 'NormalChecked',
          checkpoint: device.checkpointId,
          type: device.checkpointData.type,
          organization: this.session.organization.id,
          vehicle: this.session.vehicle.id,
          driver: this.session.driver.id,
          bus: this.session.vehicle.type === 'bus' ? 1 : 0,
          truck: this.session.vehicle.type === 'truck' ? 1 : 0,
          car: this.session.vehicle.type === 'car' ? 1 : 0,
          motorcycle: this.session.vehicle.type === 'motorcycle' ? 1 : 0,
          other: this.session.vehicle.type === 'other' ? 1 : 0,
          by: user,
          at: new Date(),
          payload: {
            evidence_1: this.session.vehicleCheck?.evidence_1,
            evidence_2: this.session.vehicleCheck?.evidence_2,
          },
        }),
      );

      this.router.push('/op');
      Toast.open(t('normal activity added'));
      return;
    }

    if (this.session.clearanceStatus !== 'need approval') {
      throw new Error('rejected by system');
    }

    const user = auth.claims()?.id;
    if (!user) {
      throw new Error('not login');
    }

    const { id } = await directusClient.request(
      createItem('approval', {
        type: 'Expired',
        checkpoint: device.checkpointId,
        payload: {
          organization: this.session.organization,
          vehicleStatus: this.session.vehicleStatus,
          vehicle: this.session.vehicle,
          vehicleCheck: this.session.vehicleCheck,
          driverStatus: this.session.driverStatus,
          driver: this.session.driver,
          driverCheck: this.session.driverCheck,
        },
        created_by: user,
        created_at: new Date(),
      }),
    );

    this.router.push(`/op/wait-approval?id=${id}`);
  }

  private async onFormSubmit(evt: Event) {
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

    const user = auth.claims()?.id;
    if (!user) {
      throw new Error('not login');
    }

    try {
      this.session = this.session.checkDriver({
        document: model.document,
      });

      await this.finalize();
    } catch (err) {
      console.error('err', err);
      Toast.error(err);
    }
  }

  private renderStatus() {
    const status = this.session.driverStatus;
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
}
