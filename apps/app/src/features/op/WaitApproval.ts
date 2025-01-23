import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { t } from '@stores/i18n.js';
import ipmsLogo from '@stores/img/ipms.png';
import okImg from '@stores/img/ok.png';
import nokImg from '@stores/img/nok.png';
import { OpPage } from './OpPage.js';
import { directusClient } from '@stores/directusClient.js';
import { readItem } from '@directus/sdk';

@customElement('op-wait-approval')
export class WaitApproval extends OpPage {
  protected pageTitle = t('Wait Approval');

  private waiting = true;

  @state()
  private status?: string;

  connectedCallback(): void {
    super.connectedCallback();

    this.waiting = true;
    const id = this.router.ctx.query.id;
    if (!id) {
      return;
    }
    this.waitForUpdate(id);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();

    this.waiting = false;
  }

  async waitForUpdate(id: string) {
    while (this.waiting) {
      await sleep(1000);

      const approval = await directusClient.request(readItem('approval', id));
      if (approval.status) {
        this.status = approval.status;
        this.waiting = false;
      }
    }
  }

  protected renderContent() {
    return html`
      <div class="v-full d-flex align-items-center justify-content-center" style="top: 100px; bottom: 100px">
        <div class="text-center">
          ${this.renderStatus()}
          <div>
          </div>
        </div>
      </div>
    `;
  }

  private renderStatus() {
    if (!this.status) {
      return html`
        <h1 class="mb-5"> ${t('Waiting...')} </h1>
        <div class="mb-5"> <img src=${ipmsLogo} alt="IPMS" width="230"> </div>
        <div> ${t('Please wait for supervisor approval')} </div>
      `;
    }

    if (this.status === 'approved') {
      return html`
        <h1 class="mb-5 text-success"> ${t('Approved')} </h1>
        <div class="mb-5"> <img src=${okImg} alt="IPMS" width="230"> </div>
        <div> <a href="/op" class="btn btn-lg btn-secondary">Close</a> </div>
      `;
    }

    if (this.status === 'rejected') {
      return html`
        <h1 class="mb-5 text-danger"> ${t('Rejected')} </h1>
        <div class="mb-5"> <img src=${nokImg} alt="IPMS" width="230"> </div>
        <div> <a href="/op" class="btn btn-lg btn-secondary">Close</a> </div>
      `;
    }
  }
}

function sleep(t = 1000) {
  return new Promise((resolve) => setTimeout(resolve, t));
}
