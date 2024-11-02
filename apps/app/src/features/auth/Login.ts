import { html } from 'lit';
import { customElement, query, state } from 'lit/decorators.js';
import '@lib/fields/RecordField.js';
import '@lib/fields/TextField.js';
import '@lib/components/Button.js';
import { i18n } from '@stores/i18n.js';
import type { RecordField } from '@lib/fields/RecordField.js';
import { Toast } from '@lib/components/Toast.js';
import { auth } from '@stores/auth.js';
import { BasePage } from '@lib/fw/BasePage.js';

const t = i18n.createTranslator('auth');

@customElement('x-login')
export class Login extends BasePage {
  protected pageLayout = 'full';
  protected pageTitle = t('Login');

  @state()
  private submitting = false;

  @query('f-record-field')
  private readonly record!: RecordField;

  protected render(): unknown {
    return html`
      <div class="v-full d-flex align-items-center justify-content-center">
        <div class="p-3" style="width: 100%; max-width: 400px">
          <form @submit=${this.onSubmit}>
            <f-record-field>
              <div class="mb-3">
                <f-text-field
                  name="username"
                  label=${t('Username')}
                  required
                ></f-text-field>
              </div>

              <div class="mb-3">
                <f-text-field type="password"
                  name="password"
                  label=${t('Password')}
                  required
                ></f-text-field>
              </div>
            </f-record-field>

            <div class="mb-3">
              <c-button
                variant="primary"
                type="submit"
                ?processing=${this.submitting}
                label=${t('Login')}
                icon="key"
              ></c-button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  private async onSubmit(evt: Event) {
    evt.preventDefault();

    if (!this.record.ok()) {
      return;
    }

    this.submitting = true;
    try {
      const model = this.record.value as Record<string, string>;
      await auth.login(model.username, model.password);
      Toast.open(t('Welcome'));
      this.router.push('/');
    } catch (err) {
      console.error('submit err:', err);
      Toast.open(t('Unauthorized'), { variant: 'danger' });
    } finally {
      this.submitting = false;
    }
  }
}
