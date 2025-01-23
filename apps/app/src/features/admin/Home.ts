import { aggregate } from '@directus/sdk';
import { Toast } from '@lib/components/Toast.js';
import { auth } from '@stores/auth.js';
import { config } from '@stores/config.js';
import { directusClient } from '@stores/directusClient.js';
import { i18n } from '@stores/i18n.js';
import { html, LitElement } from 'lit';
import { customElement, state } from 'lit/decorators.js';

const t = i18n.createTranslator('app');

@customElement('a-home')
export class Home extends LitElement {
  protected pageTitle = t('Home');

  @state()
  private todayStat = {
    in: 0,
    out: 0,
  };

  @state()
  private pendingBypass = 0;

  protected createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }

  connectedCallback(): void {
    super.connectedCallback();

    this.requestLoadTodayStat();
    this.requestLoadBypassStat();
  }

  private async requestLoadTodayStat() {
    const today = new Intl.DateTimeFormat('en-CA').format(new Date());
    const dateStart = new Date(`${today} 00:00:00`);
    const dateEnd = new Date(`${today} 23:59:59`);
    const rows = await directusClient.request(
      aggregate('cpevent', {
        aggregate: { count: '*' },
        groupBy: ['type'],
        query: {
          filter: {
            at: {
              _between: [dateStart, dateEnd],
            },
          },
        },
      }),
    );

    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    const stat: any = { in: 0, out: 0 };
    for (const row of rows) {
      stat[row.type] = row.count;
    }
    this.todayStat = stat;
  }

  private async requestLoadBypassStat() {
    const [{ count }] = await directusClient.request(
      aggregate('bypass', {
        aggregate: { count: '*' },
        // groupBy: ['status'],
        query: {
          filter: {
            reported_by: { _null: true },
          },
        },
      }),
    );

    this.pendingBypass = count as unknown as number;
  }

  protected render(): unknown {
    const claims = auth.claims();
    if (!claims) {
      return;
    }

    return html`
      <style>
        .statbox{
          font-size: 5rem;
        }
      </style>
      <div class="container-fluid pt-3">
        <h1>
          ${this.pageTitle}
        </h1>

        <p>
          ${t('Welcome')}, 
          <strong>
            ${claims.first_name} ${claims.last_name} 
          </strong>
          (${claims.role.name})
        </p>

        ${this.renderActions()}

        <div class="mb-3 row">
          ${this.renderTodayStat()}
          ${this.renderBypass()}
        </div>

      </div>
    `;
  }

  private renderTodayStat() {
    return html`
      <div class="col">
        <label>${t('Today In')}</label>
        <div class="statbox rounded border p-3 text-center alert alert-light">
          ${this.todayStat.in}
        </div>
      </div>

      <div class="col">
        <label>${t('Today Out')}</label>
        <div class="statbox rounded border p-3 text-center alert alert-light">
          ${this.todayStat.out} 
        </div>
      </div>
    `;
  }

  private renderBypass() {
    if (auth.claims()?.role.name !== 'Supervisor') {
      return;
    }

    const styleClass = this.pendingBypass === 0 ? 'alert-success' : 'alert-warning';

    return html`
      <div class="col">
        <label>
          ${t('Pending Bypass')}
        </label>

        <a href="/spv/bypass" style="text-decoration: none">
          <div class="statbox rounded border p-3 text-center alert ${styleClass}">
            ${this.pendingBypass}
          </div>
        </a>
      </div>
    `;
  }

  private renderActions() {
    if (auth.claims()?.role.name !== 'Administrator') {
      return;
    }

    return html`
      <div class="mb-3">
        <button class="btn btn-primary" @click=${this.onSyncAdminClick}>
          ${t('Sync Admin')}
        </button>

        <button class="btn btn-primary" @click=${this.onSyncCpClick}>
          ${t('Sync Checkpoint')}
        </button>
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
