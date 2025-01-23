import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { t } from '@stores/i18n.js';
import ipmsLogo from '@stores/img/ipms.png';
import { OpPage } from './OpPage.js';

@customElement('op-login-pin')
export class Login extends OpPage {
  protected pageTitle = t('Login Pin');

  connectedCallback(): void {
    super.connectedCallback();

    setTimeout(() => {
      const pinInput = document.getElementById('pinInput') as HTMLElement;
      const pinBoxes = pinInput.querySelectorAll('.pin-box') as unknown as HTMLInputElement[];

      pinBoxes.forEach((box, index) => {
        box.addEventListener('input', () => {
          if (box.innerText.length > 1) {
            box.innerText = box.innerText.slice(0, 1); // Batas 1 karakter
          }

          // Pindah ke kotak berikutnya setelah input
          if (box.innerText.length === 1 && index < pinBoxes.length - 1) {
            pinBoxes[index + 1].focus();
          }
        });

        box.addEventListener('keydown', (e) => {
          if (e.key === 'Backspace' && !box.innerText && index > 0) {
            pinBoxes[index - 1].focus(); // Pindah ke kotak sebelumnya saat backspace
          }
        });
      });

      const el = this.querySelector('.pin-box') as HTMLInputElement;
      if (!el) {
        console.error('pin box not ready');
        return;
      }
      el.focus();
    }, 1000);
  }

  protected renderContent() {
    return html`
      <style>
        .pin-input {
          display: flex;
          gap: 10px;
        }
        .pin-box {
          width: 50px;
          height: 50px;
          border: 2px solid #ccc;
          border-radius: 5px;
          text-align: center;
          font-size: 24px;
          line-height: 46px;
          background-color: white;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
        }
        .pin-box:focus {
          outline: none;
          border-color: #007bff;
        }
      </style>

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
              ${t('Input your PIN')}
            </h1>

            <div class="pin-input mb-5" id="pinInput">
              <div class="pin-box" contenteditable="true" inputmode="numeric" maxlength="1"></div>
              <div class="pin-box" contenteditable="true" inputmode="numeric" maxlength="1"></div>
              <div class="pin-box" contenteditable="true" inputmode="numeric" maxlength="1"></div>
              <div class="pin-box" contenteditable="true" inputmode="numeric" maxlength="1"></div>
            </div>

            <div>
              <button class="btn btn-lg btn-primary">Submit</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}
