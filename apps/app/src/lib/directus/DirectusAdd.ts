import { createItem } from '@directus/sdk';
import { Toast } from '@lib/components/Toast.js';
import { BaseForm } from '@lib/fw/BaseForm.js';
import { t } from '@stores/i18n.js';
import type { DirectusRestClient } from './types.js';

export class DirectusAdd<T extends object = Record<string, unknown>> extends BaseForm<T> {
  protected collection = '';
  protected client!: DirectusRestClient;

  connectedCallback(): void {
    super.connectedCallback();

    this.pageTitle = t('Add {}', t('$token', this.collection));
  }

  protected load(): Promise<T | undefined> {
    return Promise.resolve(undefined);
  }

  protected async submit(value: T) {
    await this.client.request(createItem(this.collection, { ...value }));
    Toast.open(t('{} added', t('$token', this.collection)));
    return {};
  }
}
