import { html } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import '@lib/components/Modal.js';
import { BasePage } from '@lib/fw/BasePage.js';
import '@lib/fields/RecordField.js';
import '@lib/fields/ArrayField.js';
import '@lib/fields/TextField.js';
import { RecordField } from '@lib/fields/RecordField.js';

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
                <f-array-field
                  name="items"
                  label="Items"
                >
                  <f-text-field required></f-text-field>
                </f-array-field>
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
      console.info('test-submit', this.value);
    }
  }

  private onMutate(evt: Event) {
    const target = evt.target as unknown as { value: Record<string, unknown> };
    this.value = target.value;
    console.info('test-value', this.value.items);
  }
}
