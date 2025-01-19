import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { t } from '@stores/i18n.js';
import { OpPage } from './OpPage.js';
import { auth } from '@stores/auth.js';

@customElement('op-home')
export class Home extends OpPage {
  protected pageTitle = t('Home');

  protected renderContent() {
    return html`
      <div class="container">
        <div class="mb-3">
          <a href="/op/normal" class="btn btn-primary">
            ${t('Normal')}
          </a>
        </div>

        <div class="mb-3">
          <a href="/op/temp" class="btn btn-primary">
            ${t('Temporary')}
          </a>
        </div>
        
        <div class="mb-3">
          <button @click=${this.onLogoutClick} class="btn btn-primary">
            ${t('Logout')}
          </button>
        </div>
      </div>
    `;
  }

  private async onLogoutClick(evt: Event) {
    evt.preventDefault();
    evt.stopImmediatePropagation();

    await auth.logout();
    this.router.replace('/op/login');
  }
}
