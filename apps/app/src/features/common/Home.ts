import { Toast } from '@lib/components/Toast.js';
import { auth } from '@stores/auth.js';
import { config } from '@stores/config.js';
import { i18n } from '@stores/i18n.js';
import { html, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';

const t = i18n.createTranslator('app');

@customElement('a-home')
export class Home extends LitElement {
  protected pageTitle = t('Home');

  protected createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }

  protected render(): unknown {
    return html`
      <div class="container-fluid pt-3">
        <h1>
          ${this.pageTitle}
        </h1>

        <p>
          ${t('Welcome')}
        </p>

        <div class="mb-3">
          <button class="btn btn-primary" @click=${this.onSyncAdminClick}>
            ${t('Sync Admin')}
          </button>

          <button class="btn btn-primary" @click=${this.onSyncCpClick}>
            ${t('Sync Checkpoint')}
          </button>
        </div>
      </div>
    `;
  }

  private async onSyncAdminClick(evt: Event) {
    evt.preventDefault();

    const toast = Toast.open(t('syncing...'), { duration: 0 });
    try {
      await fetch(`${config.directusUrl}/ipms/sync/adminevent`);
    } finally {
      toast.close();
    }
  }

  private async onSyncCpClick(evt: Event) {
    evt.preventDefault();

    const toast = Toast.open(t('syncing...'), { duration: 0 });
    try {
      await fetch(`${config.directusUrl}/ipms/sync/cpevent`);
    } finally {
      toast.close();
    }
  }
}
