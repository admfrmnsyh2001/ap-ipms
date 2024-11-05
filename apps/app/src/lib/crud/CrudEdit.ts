import { t } from '@stores/i18n.js';
import { customElement } from 'lit/decorators.js';
import { Toast } from '@lib/components/Toast.js';
import type { Item } from './Item.js';
import { BaseForm } from '@lib/fw/BaseForm.js';
import type { Dao } from './Dao.js';
import type { Schema } from '@roh/schema';
import type { FormConfig } from './FormConfig.js';

@customElement('crud-edit')
export class CrudEdit extends BaseForm<Item> {
  protected collection = '';
  protected dao!: Dao;
  protected schema!: Schema;
  protected config!: FormConfig;

  async routeCallback(): Promise<void> {
    await Promise.all(this.config.fields.map((field) => field.prepare?.()));
    super.routeCallback();
  }

  protected renderLayout(): unknown {
    return this.config.renderLayout();
  }

  protected async load(): Promise<Item | undefined> {
    const item = await this.dao.read(this.collection, this.router.ctx.params.key);
    this.initialValue = item;
    return item;
  }

  protected async submit(value: Item) {
    await this.dao.update(this.collection, this.router.ctx.params.key, this.mutatedValue);
    Toast.open(t('{} edited', t('$token', this.collection)));
    return {};
  }
}
