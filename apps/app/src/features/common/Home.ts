import { auth } from '@stores/auth.js';
import { i18n } from '@stores/i18n.js';
import { html, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';

const t = i18n.createTranslator('app');

@customElement('x-home')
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
          ${t('Welcome')} ${auth.me()?.employee.name}
        </p>
      </div>
    `;
  }
}
