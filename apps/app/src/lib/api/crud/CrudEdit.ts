import { t } from '@stores/i18n.js';
import { customElement } from 'lit/decorators.js';
import { readItem } from '../readItem.js';
import '@lib/fields/TextField.js';
import { CrudForm } from './CrudForm.js';
import { updateItem } from '../updateItem.js';
import { Toast } from '@lib/components/Toast.js';

@customElement('apicrud-edit')
export class CrudEdit<T extends object = Record<string, unknown>> extends CrudForm<T> {
  private initialValue?: T;

  connectedCallback() {
    super.connectedCallback();

    this.pageTitle = t('Edit {}', t('$token', this.collection));
  }

  protected async load(): Promise<T | undefined> {
    const item = await this.api.request(readItem(this.collection, this.router.ctx.params.key));
    this.initialValue = item;
    return item;
  }

  protected async submit(value: T) {
    if (!this.initialValue) {
      throw new Error('undefined initial value');
    }

    const changes = changesOnly(this.initialValue, value);
    await this.api.request(updateItem(this.collection, this.router.ctx.params.key, changes));
    Toast.open(t('{} edited', t('$token', this.collection)));
    return {};
  }
}

function changesOnly<T extends object>(initialValue: T, value: T) {
  const result: Record<string, unknown> = {};

  for (const key in initialValue) {
    if (initialValue[key] !== value[key]) {
      result[key] = value[key];
    }
  }

  return result;
}
