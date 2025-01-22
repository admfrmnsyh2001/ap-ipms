import { html } from 'lit';
import { BasePage } from '@lib/fw/BasePage.js';
import logo from '@stores/img/logo-bw.png';
import { auth } from '@stores/auth.js';
import { t } from '@stores/i18n.js';
import { device } from '@stores/device.js';

export abstract class OpPage extends BasePage {
  protected pageLayout = 'full';
  protected pageTitle = 'OP';

  protected abstract renderContent(): unknown;

  protected render(): unknown {
    return html`
      <div class="v-full overflow-auto">
        <div class="op-head">
          <div class="d-flex">
            <div class="flex-grow-1">
              <!-- <a href="/op"> -->
              <img src=${logo} alt="injourney airports" width="150" class="m-3">
              <!-- </a> -->
            </div>
            <div class="m-3 d-flex align-items-center">
              ${this.renderWelcome()}
            </div>
          </div>

          <div class="bg-white" style="border-top-right-radius: 100px">
            &nbsp;
          </div>
        </div>

        ${this.renderContent()}
      </div>
    `;
  }

  private renderWelcome() {
    const claims = auth.claims();
    if (!claims) {
      return;
    }

    return html`
      <div class="text-end">
        <div>
          ${t('Welcome at {}', device.checkpointData.name)}
        </div>
        <div>
          <strong>
            ${claims.first_name}
            ${claims.last_name}
          </strong>
        </div>
        <div>
        </div>
      </div>
    `;
  }
}
