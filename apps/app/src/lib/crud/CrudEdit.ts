import { t } from '@stores/i18n.js';
import { customElement } from 'lit/decorators.js';
import '@lib/fields/TextField.js';
import { CrudForm } from './CrudForm.js';
import { Toast } from '@lib/components/Toast.js';
import type { Item } from './Item.js';

@customElement('crud-edit')
export class CrudEdit extends CrudForm {
  private initialValue?: Item;

  connectedCallback() {
    super.connectedCallback();

    this.pageTitle = t('Edit {}', t('$token', this.collection));
  }

  protected async load(): Promise<Item | undefined> {
    const item = await this.dao.read(this.collection, this.router.ctx.params.key);
    this.initialValue = item;
    return item;
  }

  protected async submit(value: Item) {
    if (!this.initialValue) {
      throw new Error('undefined initial value');
    }

    const changes = changesOnly(this.initialValue, value);
    await this.dao.update(this.collection, this.router.ctx.params.key, changes);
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
