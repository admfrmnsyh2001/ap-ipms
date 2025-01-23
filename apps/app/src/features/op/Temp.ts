import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { t } from '@stores/i18n.js';
import { OpPage } from './OpPage.js';
import './AdminImg.js';
import './DirectusImageField.js';
import '@lib/fields/TextField.js';
import '@lib/components/Search.js';
import '@lib/components/Table.js';
import { directusClient } from '@stores/directusClient.js';
import { createItem, readItems } from '@directus/sdk';
import { Toast } from '@lib/components/Toast.js';
import { RecordField } from '@lib/fields/RecordField.js';
import { auth } from '@stores/auth.js';
import { ApprovalSender } from './ApprovalSender.js';
import { device } from '@stores/device.js';

type Item = Record<string, unknown>;

@customElement('op-temp')
export class Temp extends OpPage {
  protected pageTitle = t('Temp');

  @state()
  private status = 'checking';

  @state()
  private items: Item[] = [];

  @state()
  private item?: Item;

  @state()
  private value: Item = {};

  async connectedCallback() {
    super.connectedCallback();

    this.items = await this.search();
  }

  protected renderContent() {
    return html`
      <div class="container">
        <h1>
          ${t('Temporary')}
        </h1>


        ${this.renderItem()}
        ${this.renderTable()}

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

  private renderItem() {
    if (!this.item) {
      return;
    }

    return html`
      <h5 class="mb-3">
        ${t('Clearance Status')}: ${this.renderClearanceStatus()}
      </h5>

      <div class="mb-3 ">
        <div class="mb-3 row">
          <div class="col">
            <op-admin-img .key=${this.item.document}></op-admin-img>
          </div>

          <div class="col">
            <div class="mb-3">
              <label> ${t('Name')} </label>
              <div> ${this.item.name} </div>
            </div>

            <div class="mb-3">
              <label> ${t('Organization')} </label>
              <div> ${this.item.organization} </div>
            </div>

            <div class="mb-3">
              <label> ${t('Period')} </label>
              <div> ${this.item.start_date} to ${this.item.end_date} </div>
            </div>

            <div class="mb-3">
              <label> ${t('Notes')} </label>
              <div>${this.item.notes ?? '--'}</div>
            </div>
          </div>
        </div>

        <form @submit=${this.onNeedApprovalFormSubmit}>
          <f-record-field .value=${this.value}>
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
                  <td> <input type="text" class="form-control" disabled value=${this.item.bus ?? ''}> </td>
                  <td> <f-text-field name="bus"></f-text-field> </td>
                </tr>

                <tr>
                  <td> Truck </td>
                  <td> <input type="text" class="form-control" disabled value=${this.item.truck ?? ''}> </td>
                  <td> <f-text-field name="truck"></f-text-field> </td>
                </tr>

                <tr>
                  <td> Car </td>
                  <td> <input type="text" class="form-control" disabled value=${this.item.car ?? ''}> </td>
                  <td> <f-text-field name="car"></f-text-field> </td>
                </tr>

                <tr>
                  <td> Motorcycle </td>
                  <td> <input type="text" class="form-control" disabled value=${this.item.motorcycle ?? ''}> </td>
                  <td> <f-text-field name="motorcycle"></f-text-field> </td>
                </tr>

                <tr>
                  <td> Other </td>
                  <td> <input type="text" class="form-control" disabled value=${this.item.other ?? ''}> </td>
                  <td> <f-text-field name="other"></f-text-field> </td>
                </tr>
              </tbody>
            </table>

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

          <div class="mb-3 row" ?hidden=${this.status === 'rejected'}>
            <div class="col">
              <button type="submit" class="btn btn-warning btn-lg w-100"> ${t('Need Approval')} </button>
            </div>
          </div>
        </form>
      </div>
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

    if (!this.item) {
      throw new Error('invalid temp');
    }

    const user = auth.claims()?.id;
    if (!user) {
      throw new Error('not login');
    }

    this.status = 'need approval';
    Toast.open(t('approval requested'));

    const sender = new ApprovalSender(directusClient, {
      type: 'Temp',
      checkpoint: device.checkpointId,
      payload: {
        temp: this.item,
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

    await directusClient.request(
      createItem('cpevent', {
        name: 'TemporaryChecked',
        checkpoint: device.checkpointId,
        type: device.checkpointData.type,
        by: auth.claims()?.id,
        bus: model.bus,
        truck: model.truck,
        car: model.car,
        motorcycle: model.motorcycle,
        other: model.other,
        approved_by: result.by,
        at: new Date(),
        payload: {
          temp: this.item.id,
          evidence_1: model.evidence_1,
          evidence_2: model.evidence_2,
        },
      }),
    );

    this.status = 'clear';

    this.router.push('/op');
    Toast.open(t('activity added'));
  }

  private renderSearch() {
    return html`
      <div class="mb-3">
        <c-search @search=${this.onSearch}></c-search>
      </div>
    `;
  }

  private renderTable() {
    if (this.item) {
      return;
    }

    return html`
      ${this.renderSearch()}

      <div class="mb-3">
        <c-table
          striped
          .items=${this.items}
        >
          <c-table-column name="name" label=${t('Name')} .renderer=${(item: Item) => this.renderLink(item)}></c-table-column>
          <c-table-column name="organization" label=${t('Organization')}></c-table-column>
          <c-table-column name="start_date" label=${t('Start')}></c-table-column>
          <c-table-column name="end_date" label=${t('End')}></c-table-column>
          <!-- <c-table-column name="notes" label=${t('Notes')} width="300"></c-table-column> -->
        </c-table>
      </div>
    `;
  }

  private renderLink(item: Item) {
    return html`
      <td>
        <a href="#" @click=${(evt: Event) => this.onItemClick(evt, item)}>
          ${item.name}
        </a>
      </td>
    `;
  }

  private onItemClick(evt: Event, item: Item) {
    evt.preventDefault();
    evt.stopImmediatePropagation();
    this.item = item;
    this.value = { ...item };
  }

  private async onSearch(evt: Event) {
    const search = (evt.target as HTMLInputElement).value;
    this.items = await this.search(search);
  }

  private async search(search?: string) {
    const toast = Toast.open(t('searching...'), { duration: 0 });

    const now = new Intl.DateTimeFormat('en-CA').format(new Date());

    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    const query: any = {
      filter: {
        start_date: { _lte: now },
        end_date: { _gte: now },
      },
    };
    if (search) {
      query.search = search;
    }

    try {
      const items = await directusClient.request(readItems('temp', query));
      return items;
    } finally {
      toast.close();
    }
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
}
