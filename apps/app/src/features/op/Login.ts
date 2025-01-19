import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { t } from '@stores/i18n.js';
import ipmsLogo from '@stores/img/ipms.png';
import tapIdCardImg from '@stores/img/tapidcard.png';
import { CardReader } from './CardReader.js';
import { OpPage } from './OpPage.js';
import { createStaticClient } from '@stores/directusClient.js';
import { readUsers } from '@directus/sdk';
import { Toast } from '@lib/components/Toast.js';
import { InputModal } from '@lib/components/InputModal.js';
import { auth } from '@stores/auth.js';

@customElement('op-login')
export class Login extends OpPage {
  protected pageTitle = t('Login');

  private reader = new CardReader(async (value) => {
    const client = createStaticClient();
    const [row] = await client.request(
      readUsers({
        filter: {
          description: value,
        },
      }),
    );

    if (!row) {
      Toast.error(t('unregistered card'));
      return;
    }

    const pin = await InputModal.show(t('Input your PIN'));
    if (!pin) {
      return;
    }

    try {
      await auth.login(row.email.split('@')[0], pin);

      Toast.open(t('Welcome'));

      this.router.push('/op');
    } catch (err) {
      console.error(err);
      Toast.error(t('Unauthorized'));
    }
  });

  connectedCallback(): void {
    super.connectedCallback();
    this.reader.open();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.reader.close();
  }

  protected renderContent() {
    return html`
      <div class="v-full d-flex align-items-center justify-content-center" style="top: 100px; bottom: 100px">
        <div class="text-center">
          <div class="mb-5">
            <img src=${ipmsLogo} alt="IPMS" width="230">
          </div>

          <br>
          <br>
          <br>

          <div>
            <h1 class="mb-5">
              ${t('Tap your ID Card')}
            </h1>

            <div class="mb-5">
              <img src="${tapIdCardImg}" alt="" width="200">
            </div>

            <div>
              ${t('Tap and hold your ID Card behind this device')}
            </div>
          </div>
        </div>
      </div>
    `;
  }
}
