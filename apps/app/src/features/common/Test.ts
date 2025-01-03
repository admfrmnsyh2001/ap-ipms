import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { BasePage } from '@lib/fw/BasePage.js';
import '@lib/fields/FileField.js';
import '@lib/fields/TextField.js';
import '@lib/components/Button.js';
import { Realtime } from '@lib/realtime/Realtime.js';
import { config } from '@stores/config.js';
import { auth } from '@stores/auth.js';
import { api } from '@stores/api.js';
import { createItem } from '@lib/api/createItem.js';
import { nanoid } from 'nanoid';
import { readItems } from '@lib/api/readItems.js';

@customElement('a-test')
export class Test extends BasePage {
  private realtime!: Realtime;

  @state()
  private rows: Record<string, unknown>[] = [];

  connectedCallback(): void {
    super.connectedCallback();

    this.realtime = new Realtime({
      url: config.realtimeUrl,
      token: () => auth.token ?? '',
    });

    this.realtime.subscribe({ collection: ['role'] }, () => {
      this.requestLoad();
    });

    this.realtime.connect();
    this.requestLoad();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.realtime.destroy();
  }

  private async requestLoad() {
    const result = await api.request(readItems('role'));
    this.rows = result.items;
  }

  protected render(): unknown {
    return html`
      <div class="container-fluid pt-3">
        <h1> Test </h1>

        <div class="mb-3">
          <button class="btn btn-primary" @click=${this.onAddClick}> Add </button>
        </div>

        <ul>
          ${this.rows.map((row) => html`<li>${row.name}</li>`)}
        </ul>
      </div>
    `;
  }

  private async onAddClick() {
    await api.request(createItem('role', { name: nanoid() }));
  }
}
