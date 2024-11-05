import { html } from 'lit';
import '@lib/fields/RecordField.js';
import { state } from 'lit/decorators.js';
import { Toast } from '@lib/components/Toast.js';
import '@lib/components/Button.js';
import { BasePage } from './BasePage.js';
import { t } from '@stores/i18n.js';
import type { RecordField } from '@lib/fields/RecordField.js';

export abstract class BaseForm<T = Record<string, unknown>> extends BasePage {
  protected submitLabel = t('Save');
  protected cancelLabel = t('Cancel');

  protected initialValue?: T;

  @state()
  protected value?: T;

  @state()
  private errors: Record<string, string> = {};

  @state()
  private submitting = false;

  get mutatedValue(): Partial<T> {
    if (!this.value) {
      throw new Error('invalid value');
    }

    if (!this.initialValue) {
      return { ...this.value };
    }

    const merged = { ...this.initialValue, ...this.value };

    const result = {} as NonNullable<T>;

    for (const key in merged) {
      const aValue = this.initialValue[key] ?? null;
      const bValue = this.value[key] ?? null;
      if (aValue !== bValue) {
        result[key] = this.value[key];
      }
    }

    return result;
  }

  protected abstract renderLayout(): unknown;
  protected abstract load(): Promise<T | undefined>;
  protected abstract submit(value: T): Promise<Record<string, string>>;

  async routeCallback() {
    await this.requestLoad();
  }

  protected async requestLoad() {
    this.value = await this.load();
    this.initialValue = this.value;
  }

  protected render(): unknown {
    return html`
      <div class="container-fluid pt-3">
        <div class="mb-3">
          <h1>
            ${this.pageTitle ?? ''}
          </h1>
        </div>

        <form @submit=${this.onFormSubmit}>
          <f-record-field
            .value=${this.value}
            .errors=${this.errors}
            @mutate=${this.onMutate}
          >
            ${this.renderLayout()}
          </f-record-field>

          <div class="mb-3">
            <c-button variant="primary" type="submit"
              icon="floppy"
              label=${this.submitLabel}
              ?processing=${this.submitting}
            ></c-button>
            <c-button @click=${this.onCancel} label=${this.cancelLabel}></c-button>
          </div>
        </form>
      </div>
    `;
  }

  private onMutate(evt: Event) {
    const target = evt.target as RecordField;
    this.value = {
      ...this.initialValue,
      ...target.value,
    } as T;
    this.errors = target.errors;
  }

  private async onFormSubmit(evt: Event) {
    evt.preventDefault();

    const record = (evt.target as HTMLElement).firstElementChild as RecordField;
    if (!record.ok()) {
      return;
    }

    const ok = await this.requestSubmit();
    if (ok) {
      this.router.pop();
    }
  }

  protected async requestSubmit(): Promise<boolean> {
    this.submitting = true;
    try {
      if (!this.value) {
        throw new Error('invalid form');
      }

      const errors = await this.submit(this.value);
      if (Object.keys(errors).length !== 0) {
        this.errors = errors;
        throw new Error('failed submit');
      }

      this.submitting = false;
      return true;
    } catch (err) {
      Toast.error(err);
      this.submitting = false;
      return false;
    }
  }

  protected onCancel() {
    this.router.pop();
  }
}
