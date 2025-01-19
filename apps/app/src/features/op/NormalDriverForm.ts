import { t } from '@stores/i18n.js';
import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import './AdminImg.js';
import './DirectusImageField.js';
import '@lib/fields/RecordField.js';
import { RecordField } from '@lib/fields/RecordField.js';

interface Driver {
  id: string;
  identity_no: string;
  name: string;
  photo: string;
  organization: {
    id: string;
    name: string;
  };
  valid_from: string;
  valid_to: string;
  status: string;
}

interface DriverCheck {
  permit?: string;
}

export interface DriverForm {
  driver: Driver;
  check?: DriverCheck;
}

@customElement('op-normal-driver-form')
export class NormalDriverForm extends LitElement {
  @property({ attribute: false })
  protected value?: DriverForm;
  // protected value?: DriverForm = {
  //   driver: {
  //     name: 'fooyy',
  //     identity_no: '12345A,',
  //     organization: {
  //       id: 'x',
  //       name: 'PT adnuA',
  //     },
  //     valid_from: '2025-01-01',
  //     valid_to: '2025-01-01',
  //     status: 'ok',
  //   },
  // };

  protected render(): unknown {
    return html`
      <style>
        .data-row label {
          color: grey;
        }

      </style>

      ${this.renderDriver()}

      ${this.renderForm()}
    `;
  }

  private renderForm() {
    if (!this.value) {
      return;
    }

    return html`
      <form @submit=${this.onFormSubmit}>
        <f-record-field @mutate=${this.onFormMutate}>
          <div class="mb-3">
            <op-image-field
              name="ext_permit"
              label=${t('Permit')}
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

    const record = RecordField.of<DriverCheck>(evt.target);

    if (!record.validate()) {
      return;
    }

    const model = record.value;
    if (!model) {
      return;
    }

    this.value = {
      ...(this.value as DriverForm),
      check: model,
    };

    this.dispatchEvent(
      new CustomEvent('mutate', {
        bubbles: true,
        composed: true,
      }),
    );
  }

  private onFormMutate(evt: Event) {
    evt.stopImmediatePropagation();
  }

  private renderDriver() {
    if (!this.value) {
      return html`
        <div class="alert alert-warning" role="alert">
          ${t('Ask driver to perform face recognition through the device.')}
        </div>

      `;
    }
    return html`
      <h5 class="mb-3">
        ${t('Driver Status')}: ${this.renderStatus(this.value.driver.status)}
      </h5>

      <div class="row mb-3">
        <div class="col-6">
          <op-admin-img .key=${this.value.driver.photo}></op-admin-img>
        </div>

        <div class="col-6">
          <div class="mb-3 data-row">
            <label>
              ${t('Organization')}
            </label>
            <div>
              ${this.value.driver.organization.name}
            </div>
          </div>

          <div class="mb-3 data-row">
            <label>
              ${t('Identity No')}
            </label>
            <div>
              ${this.value.driver.identity_no}
            </div>
          </div>

          <div class="mb-3 data-row">
            <label>
              ${t('Name')}
            </label>
            <div>
              ${this.value.driver.name}
            </div>
          </div>

          <div class="mb-3 data-row">
            <label>
              ${t('Valid Period')}
            </label>
            <div>
              <span ?hidden=${!this.value}>
                ${this.value.driver.valid_from}
                to
                ${this.value.driver.valid_to}
              </span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderStatus(status: string) {
    if (status === 'expired') {
      return html`
        <span class="badge text-bg-danger">${status}</span>
      `;
    }

    if (status === 'ok') {
      return html`
        <span class="badge text-bg-success">${status}</span>
      `;
    }

    return html`
      <span class="badge text-bg-secondary">${status ?? 'unknown'}</span>
    `;
  }

  protected createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }
}
