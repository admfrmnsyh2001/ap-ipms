import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { t } from '@stores/i18n.js';
import { OpPage } from './OpPage.js';
import scanDriverImg from '@stores/img/scan-driver.png';
import './NormalVehicleForm.js';
import './NormalDriverForm.js';
import type { VehicleForm } from './NormalVehicleForm.js';
import type { DriverForm } from './NormalDriverForm.js';

@customElement('op-normal')
export class Normal extends OpPage {
  protected pageTitle = t('Normal');

  @state()
  private status = 'checking';

  @state()
  private mode = 'driver';

  @state()
  private vehicleForm?: VehicleForm;

  @state()
  private driverForm?: DriverForm;

  protected renderContent() {
    return html`
      <div class="container">
        <h1>
          ${t('Normal')}
        </h1>

        ${this.renderStatus()}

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
            <div class="${this.mode === 'vehicle' ? 'text-bg-secondary' : 'text-bg-success'} rounded d-flex flex-column justify-content-center text-center p-3">
              <div class="mb-3">
                <img src=${scanDriverImg} alt="" width="80">
              </div>

              <div>
                ${t('Scan Driver')}
              </div>
            </div>
          </div>
        </div>

        ${this.renderForm()}

        <div class="mt-5">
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

  private renderForm() {
    if (this.mode === 'vehicle') {
      return html`
        <op-normal-vehicle-form @mutate=${this.onVehicleMutate}></op-normal-vehicle-form>
      `;
    }

    if (this.mode === 'driver') {
      return html`
        <op-normal-driver-form></op-normal-driver-form>
      `;
    }
  }

  private onVehicleMutate(evt: Event) {
    this.vehicleForm = (evt.target as unknown as { value: VehicleForm }).value;
    this.mode = 'driver';
  }

  private renderStatus() {
    const renderStatusBadge = () => {
      if (this.status === 'checking') {
        return html`
          <span class="badge text-bg-warning">
            ${this.status}
          </span>
        `;
      }

      return html`
        <span class="badge text-bg-success">
          ${this.status}
        </span>
        `;
    };

    return html`
      <h5 class="mb-3">
        ${t('Clearance Status')}: ${renderStatusBadge()}
      </h5>
    `;
  }

  private onScanVehicleClick(evt: Event) {
    evt.stopImmediatePropagation();

    this.mode = 'vehicle';
  }

  private onScanDriverClick(evt: Event) {
    evt.stopImmediatePropagation();

    this.mode = 'driver';
  }
}
