import { readItem, updateItem } from '@directus/sdk';
import { ConfirmModal } from '@lib/components/ConfirmModal.js';
import { BasePage } from '@lib/fw/BasePage.js';
import { auth } from '@stores/auth.js';
import { directusClient } from '@stores/directusClient.js';
import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';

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

        ${this.renderActions()}

        <div class="mb-3">
          <label for=""> ${t('Payload')} </label>
          <pre class="p-3 border rounded">${JSON.stringify(this.value.payload, null, 2)}</pre>
        </div>
      </div>
    `;
  }

  private renderTitle() {
    if (!this.value) {
      return t('Approval');
    }

    return `${t('Approval')} ${this.value.type}`;
  }

  private renderActions() {
    return html`
      <div class="mb-3">
        <button class="btn btn-success" @click=${this.onApproveClick}> ${t('Approve')} </button>
        <button class="btn btn-danger" @click=${this.onRejectClick}> ${t('Reject')} </button>
      </div>
    `;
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
