import { t } from '@stores/i18n.js';
import { customElement } from 'lit/decorators.js';
import '@lib/fields/TextField.js';
import { CrudForm } from './CrudForm.js';
import { Toast } from '@lib/components/Toast.js';
import type { Item } from './Item.js';

@customElement('crud-add')
export class CrudAdd extends CrudForm {
  connectedCallback(): void {
    super.connectedCallback();

    this.pageTitle = t('Add {}', t('$token', this.collection));
  }

  protected load(): Promise<Item | undefined> {
    return Promise.resolve(undefined);
  }

  protected async submit(value: Item) {
    await this.dao.create(this.collection, { ...value });
    Toast.open(t('{} added', t('$token', this.collection)));
    return {};
  }
}
