import { readItem, updateItem } from '@directus/sdk';
import { Toast } from '@lib/components/Toast.js';
import { BaseForm } from '../fw/BaseForm.js';
import { t } from '@stores/i18n.js';
import type { DirectusRestClient } from './types.js';

export class DirectusEdit<T extends object = Record<string, unknown>> extends BaseForm<T> {
  protected collection = '';
  protected client!: DirectusRestClient;

  connectedCallback(): void {
    super.connectedCallback();

    this.pageTitle = t('Edit {}', t('$token', this.collection));
  }

  protected async load(): Promise<T | undefined> {
    const item = await this.client.request<T>(readItem(this.collection, this.router.ctx.params.id));
    return item;
  }

  protected async submit(value: T) {
    await this.client.request(updateItem(this.collection, this.router.ctx.params.id, { ...value }));
    Toast.open(t('{} edited', t('$token', this.collection)));
    return {};
  }
}
