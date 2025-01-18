import type { Context } from './Context.js';
import type { DomainEvent } from './DomainEvent.js';
import type { Hooks } from './Hooks.js';
import { lookupRepository } from './lookupRepository.js';

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export type OnConditionFn = (changes: any) => boolean;

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export type EventFactory<T extends DomainEvent = DomainEvent, TItem = any> = (meta: TItem) => T;

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export class EventConfigurator<TItem = any> {
  constructor(
    private hooks: Hooks,
    private ctx: Context,
    private collection: string,
  ) {}

  emit<T extends DomainEvent>(paramCondition: string | OnConditionFn, eventFactory: EventFactory<T, TItem>) {
    let onCondition = paramCondition;
    if (typeof onCondition === 'string') {
      const status = onCondition;
      onCondition = (changes) => changes.status === status;
    }

    this.hooks.action(`${this.collection}.items.create`, async (meta) => {
      if (!onCondition(meta.payload)) {
        return;
      }

      const item = await this.readItem(meta.key);
      const evt = eventFactory(item);
      console.info('event emitted(create):', evt.name);
      this.ctx.emitter.emitAction(evt.name, evt);
    });

    this.hooks.action(`${this.collection}.items.update`, async (meta) => {
      if (!onCondition(meta.payload)) {
        return;
      }

      for (const key of meta.keys) {
        const item = await this.readItem(key);
        const evt = eventFactory(item);
        console.info('event emitted(update):', evt.name);
        this.ctx.emitter.emitAction(evt.name, evt);
      }
    });

    return this;
  }

  async readItem(key: string) {
    const repo = await lookupRepository<TItem>(this.ctx, this.collection);
    const item = await repo.readOne(key);
    return item;
  }
}
