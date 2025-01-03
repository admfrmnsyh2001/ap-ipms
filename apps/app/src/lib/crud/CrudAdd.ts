import { customElement } from 'lit/decorators.js';
import { Toast } from '@lib/components/Toast.js';
import type { Item } from './Item.js';
import { BaseForm } from '@lib/fw/BaseForm.js';
import type { Dao } from './Dao.js';

@customElement('crud-add')
export class CrudAdd extends BaseForm<Item> {
  protected dao!: Dao;

  async routeCallback(): Promise<void> {
    await Promise.all(this.config.fields.map((field) => field.prepare?.()));
    await super.routeCallback();
  }

  protected renderLayout(): unknown {
    return this.config.renderLayout();
  }

  protected load(): Promise<Item | undefined> {
    return Promise.resolve(undefined);
  }

  protected async submit(value: Item) {
    await this.dao.create(this.collection, { ...value });
    Toast.open(this.t('{} added', this.t('$token', this.collection)));
    return {};
  }
}
