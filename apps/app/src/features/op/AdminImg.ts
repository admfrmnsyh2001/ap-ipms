import { config } from '@stores/config.js';
import { html, LitElement } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

@customElement('op-admin-img')
export class AdminImg extends LitElement {
  @property()
  protected key?: string;

  @state()
  private src = '';

  protected createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }

  protected render(): unknown {
    this.loadKey();

    return html`
      <div class="w-100 rounded overflow-hidden bg-secondary">
        <img src=${this.src} style="width: 100%" ?hidden=${!this.src}>
      </div>
    `;
  }

  loadKey() {
    // const src = `${config.centralUrl}/assets/${this.key}`;
    const src = `${config.directusUrl}/assets/${this.key}`;
    const img = new Image();
    img.onload = () => {
      this.src = src;
    };
    img.src = src;
  }
}
