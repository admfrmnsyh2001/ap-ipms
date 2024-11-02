import { t } from '@stores/i18n.js';
import { customElement } from 'lit/decorators.js';
import '@lib/fields/TextField.js';
import { CrudForm } from './CrudForm.js';
import { Toast } from '@lib/components/Toast.js';
import { createItem } from '../createItem.js';

@customElement('apicrud-add')
export class CrudAdd<T extends object = Record<string, unknown>> extends CrudForm<T> {
  connectedCallback(): void {
    super.connectedCallback();

    this.pageTitle = t('Add {}', t('$token', this.collection));
  }

  protected load(): Promise<T | undefined> {
    return Promise.resolve(undefined);
  }

  protected async submit(value: T) {
    await this.api.request(createItem(this.collection, { ...value }));
    Toast.open(t('{} added', t('$token', this.collection)));
    return {};
  }
}
