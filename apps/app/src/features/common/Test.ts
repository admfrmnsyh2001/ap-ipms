import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { BasePage } from '@lib/fw/BasePage.js';
import '@lib/fields/FileField.js';
import '@lib/fields/TextField.js';
import '@lib/components/Button.js';
import { RecordField } from '@lib/fields/RecordField.js';

@customElement('x-test')
export class Test extends BasePage {
  protected render(): unknown {
    return html`
      <div class="container-fluid pt-3">
        <h1> Test </h1>

        <form @submit=${this.onSubmit}>
          <f-record-field required>
            <div class="row mb-3">
              <div class="col">
                <f-text-field
                  name="text"
                  label="Text"
                  required
                ></f-text-field>
              </div>
            </div>

            <div class="row mb-3">
              <div class="col">
                <f-text-field
                  name="text2"
                  label="Text 2"
                  required
                ></f-text-field>
              </div>
            </div>
          </f-record-field>

          <div>
            <c-button type="submit" label="Submit"></c-button>
          </div>
        </form>
      </div>
    `;
  }

  private onSubmit(evt: Event) {
    evt.preventDefault();

    const record = RecordField.of(evt.target);

    try {
      const value = record.assertValue();
      alert(JSON.stringify(value, null, 2));
    } catch (err) {
      console.error('err', err);
    }
  }
}
