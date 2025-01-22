import { InputModal } from '@lib/components/InputModal.js';
import { Field } from '@lib/fields/Field.js';
import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('a-card-field')
export class CardField extends Field {
  protected renderInput() {
    return html`
      <div>
        <div class="input-group ${this.error ? 'is-invalid' : ''}">
          <span class="form-control ${this.error ? 'is-invalid' : ''}"
          >
            ${this.value}
          </span>

          <button
            class="btn btn-primary"
            type="button"
            @click=${this.onReadClick}
          >
            ${t('Read')}
          </button>
        </div>
      </div>
    `;
  }

  private async onReadClick(evt: Event) {
    evt.preventDefault();

    const result = await InputModal.show(t('Read Card/Sticker'));
    if (result === undefined) {
      return;
    }

    if (!result) {
      this.updateValue('');
      return;
    }

    const type = detectStringType(result);
    if (type === 'hex') {
      if (result.length % 2 !== 0) {
        this.updateValue(result.slice(0, result.length - 1).toUpperCase());
      } else {
        this.updateValue(result.toUpperCase());
      }
      return;
    }

    if (type === 'unknown') {
      this.updateValue('');
      return;
    }

    let hexString = BigInt(result).toString(16).toUpperCase();

    if (hexString.length % 2 !== 0) {
      hexString = `0${hexString}`;
    }

    const hex = hexString.match(/.{2}/g)?.reverse().join('');
    this.updateValue(hex);
  }
}

function detectStringType(input: string) {
  if (/^\d+$/.test(input)) {
    return 'dec';
  }

  // Cek jika string adalah heksadesimal
  if (/^[0-9a-fA-F]+$/.test(input)) {
    return 'hex';
  }

  // Jika bukan keduanya
  return 'unknown';
}
