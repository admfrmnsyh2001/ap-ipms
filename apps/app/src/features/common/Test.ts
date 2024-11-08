import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { BasePage } from '@lib/fw/BasePage.js';
import '@lib/fields/FileField.js';
import '@lib/fields/TextField.js';
import '@lib/components/Button.js';
import { RecordField } from '@lib/fields/RecordField.js';
import { api } from '@stores/api.js';
import { config } from '@stores/config.js';

@customElement('x-test')
export class Test extends BasePage {
  @state()
  private value: Record<string, unknown> = {
    items: ['foo', 'bar', 'baz'],
  };

  protected render(): unknown {
    return html`
      <div class="container-fluid pt-3">
        <h1> Test </h1>

        <form @submit=${this.onSubmit}>
          <f-record-field
            .value=${this.value}
            @mutate=${this.onMutate}
          >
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
                <f-file-field
                  name="file"
                  label="File"
                  required
                  accept="image/*"
                  bucket="/test"
                  uploadurl=${config.uploadUrl}
                  .headers=${api.getAuthorizationHeaders()}
                ></f-file-field>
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

    if (RecordField.childOf(evt.target).ok()) {
      alert(JSON.stringify(this.value, null, 2));
    }
  }

  private onMutate(evt: Event) {
    const target = evt.target as unknown as { value: Record<string, unknown> };
    this.value = target.value;
  }
}
