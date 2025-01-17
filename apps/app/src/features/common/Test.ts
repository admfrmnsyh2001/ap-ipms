import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { BasePage } from '@lib/fw/BasePage.js';
import '@lib/fields/FileField.js';
import '@lib/fields/TextField.js';
import '@lib/components/Button.js';

@customElement('a-test')
export class Test extends BasePage {
  @state()
  private rows: Record<string, unknown>[] = [];

  protected render(): unknown {
    return html`
      <div class="container-fluid pt-3">
        <h1> Test </h1>

        <ul>
          ${this.rows.map((row) => html`<li>${row.name}</li>`)}
        </ul>
      </div>
    `;
  }
}
