import { readItem, updateItem } from '@directus/sdk';
import { ConfirmModal } from '@lib/components/ConfirmModal.js';
import { BasePage } from '@lib/fw/BasePage.js';
import { auth } from '@stores/auth.js';
import { directusClient } from '@stores/directusClient.js';
import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import '../op/AdminImg.js';

@customElement('a-approval-show')
export class ApprovalShow extends BasePage {
  protected pageTitle = t('Approval');

  @state()
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  private value?: any;

  async routeCallback() {
    await super.routeCallback();

    this.value = await this.load();
  }

  private async load() {
    const row = await directusClient.request(readItem('approval', this.router.ctx.params.key));
    return row;
  }

  protected render(): unknown {
    return html`
      <div class="container-fluid pt-3">
        <div class="mb-3">
          <h1>
            ${this.renderTitle()}
          </h1>
        </div>

        ${this.renderDetail()}

        <div class="mb-3">
          <button class="btn btn-success" @click=${this.onApproveClick}> ${t('Approve')} </button>
          <button class="btn btn-danger" @click=${this.onRejectClick}> ${t('Reject')} </button>
        </div>
      </div>
    `;
  }

  private renderDetail() {
    if (this.value.type === 'Expired') {
      return this.renderExpiredDetail();
    }

    return this.renderTempDetail();
  }

  private renderExpiredDetail() {
    return html`
      <h5 class="mb-3">
        ${t('Vehicle Status')}: ${this.renderStatus(this.value.payload.vehicleStatus)}
      </h5>

      <div class="row mb-3">
        <div class="col-6">
          <op-admin-img .key=${this.value.payload.vehicle.photo}></op-admin-img>
        </div>

        <div class="col-6">
          <div class="mb-3 ">
            <label> ${t('License Plate')} </label>
            <div> ${this.value.payload.vehicle.license_plate} </div>
          </div>

          <div class="mb-3 ">
            <label> ${t('Organization')} </label>
            <div> ${this.value.payload.organization?.name} </div>
          </div>

          <div class="mb-3 ">
            <label> ${t('Type')} </label>
            <div> ${this.value.payload.vehicle.type} </div>
          </div>

          <div class="mb-3 ">
            <label> ${t('Color')} </label>
            <div> ${this.value.payload.vehicle.color} </div>
          </div>

          <div class="mb-3 ">
            <label> ${t('Valid Period')} </label>
            <div>
              <span>
                ${this.value.payload.vehicle.valid_from}
                to
                ${this.value.payload.vehicle.valid_to}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="mb-3" ?hidden=${!this.value.payload.vehicleCheck.document}>
        <label> ${t('Document')} </label>
        <div class="border rounded text-bg-secondary">
          <op-admin-img .key=${this.value.payload.vehicleCheck.document}></op-admin-img>
        </div>
      </div>
      <div class="mb-3">
        <label> ${t('Evidence 1')} </label>
        <div>
          <op-admin-img .key=${this.value.payload.vehicleCheck.evidence_1}></op-admin-img>
        </div>
      </div>
      <div class="mb-3">
        <label> ${t('Evidence 2')} </label>
        <div>
          <op-admin-img .key=${this.value.payload.vehicleCheck.evidence_2}></op-admin-img>
        </div>
      </div>

      
      <h5 class="mb-3">
        ${t('Driver Status')}: ${this.renderStatus(this.value.payload.driverStatus)}
      </h5>

      <div class="row mb-3">
        <div class="col-6">
          <op-admin-img .key=${this.value.payload.driver.photo}></op-admin-img>
        </div>

        <div class="col-6">
          <div class="mb-3">
            <label> ${t('Organization')} </label>
            <div> ${this.value.payload.organization?.name} </div>
          </div>

          <div class="mb-3">
            <label> ${t('Identity No')} </label>
            <div> ${this.value.payload.driver.identity_no} </div>
          </div>

          <div class="mb-3">
            <label> ${t('Name')} </label>
            <div> ${this.value.payload.driver.name} </div>
          </div>

          <div class="mb-3">
            <label> ${t('Valid Period')} </label>
            <div>
              <span>
                ${this.value.payload.driver.valid_from} to ${this.value.payload.driver.valid_to}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="mb-3" ?hidden=${!this.value.payload.driverCheck?.document}>
        <label> ${t('Document')} </label>
        <div>
          <op-admin-img .key=${this.value.payload.driverCheck?.document}></op-admin-img>
        </div>
      </div>
    `;
  }

  private renderStatus(status: string) {
    if (status === 'ok') {
      return html`
        <span class="badge text-bg-success">${status}</span>
      `;
    }

    return html`
      <span class="badge text-bg-danger">${status}</span>
    `;
  }

  private renderTempDetail() {
    return html`
      <div class="mb-3 row">
        <div class="col">
          <op-admin-img .key=${this.value.payload.temp.document}></op-admin-img>
        </div>

        <div class="col">
          <div class="mb-3">
            <label> ${t('Name')} </label>
            <div> ${this.value.payload.temp.name} </div>
          </div>

          <div class="mb-3">
            <label> ${t('Organization')} </label>
            <div> ${this.value.payload.temp.organization} </div>
          </div>

          <div class="mb-3">
            <label> ${t('Period')} </label>
            <div> ${this.value.payload.temp.start_date} to ${this.value.payload.temp.end_date} </div>
          </div>

          <div class="mb-3">
            <label> ${t('Notes')} </label>
            <div>${this.value.payload.temp.notes ?? '--'}</div>
          </div>
        </div>
      </div>

      <div class="mb-3">
        <table class="table">
          <thead>
            <tr>
              <th scope="col"> Type </th>
              <th scope="col"> Plan </th>
              <th scope="col"> Actual </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td> Bus </td>
              <td> <input type="text" class="form-control" disabled value=${this.value.payload.temp.bus ?? ''}> </td>
              <td> <input type="text" class="form-control" disabled value=${this.value.payload.check.bus ?? ''}> </td>
            </tr>

            <tr>
              <td> Truck </td>
              <td> <input type="text" class="form-control" disabled value=${this.value.payload.temp.truck ?? ''}> </td>
              <td> <input type="text" class="form-control" disabled value=${this.value.payload.check.truck ?? ''}> </td>
            </tr>

            <tr>
              <td> Car </td>
              <td> <input type="text" class="form-control" disabled value=${this.value.payload.temp.car ?? ''}> </td>
              <td> <input type="text" class="form-control" disabled value=${this.value.payload.check.car ?? ''}> </td>
            </tr>

            <tr>
              <td> Motorcycle </td>
              <td> <input type="text" class="form-control" disabled value=${this.value.payload.temp.motorcycle ?? ''}> </td>
              <td> <input type="text" class="form-control" disabled value=${this.value.payload.check.motorcycle ?? ''}> </td>
            </tr>

            <tr>
              <td> Other </td>
              <td> <input type="text" class="form-control" disabled value=${this.value.payload.temp.other ?? ''}> </td>
              <td> <input type="text" class="form-control" disabled value=${this.value.payload.check.other ?? ''}> </td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  private renderTitle() {
    if (!this.value) {
      return t('Approval');
    }

    return t('Approval: {}', this.value.type);
  }

  private async onApproveClick() {
    const result = await ConfirmModal.show();
    if (!result) {
      return;
    }

    const user = auth.claims()?.id;
    if (!user) {
      throw new Error('not login');
    }

    await directusClient.request(
      updateItem('approval', this.router.ctx.params.key, {
        status: 'approved',
        by: user,
        at: new Date(),
      }),
    );

    this.redirect();
  }

  private async onRejectClick() {
    const result = await ConfirmModal.show();
    if (!result) {
      return;
    }

    const user = auth.claims()?.id;
    if (!user) {
      throw new Error('not login');
    }

    await directusClient.request(
      updateItem('approval', this.router.ctx.params.key, {
        status: 'rejected',
        by: user,
        at: new Date(),
      }),
    );

    this.redirect();
  }

  redirect() {
    const redirect = this.router.ctx.query.redirect;
    if (redirect) {
      this.router.push(redirect);
      return;
    }

    this.router.pop();
  }
}
