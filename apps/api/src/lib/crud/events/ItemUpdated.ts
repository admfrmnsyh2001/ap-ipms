import type { DomainEvent } from '@lib/fw/DomainEvent.js';
import type { Item } from '../Item.js';

export class ItemUpdated implements DomainEvent {
  readonly name = 'ItemUpdated';
  readonly at = new Date();

  constructor(
    readonly collection: string,
    readonly key: string,
    readonly payload: Item,
  ) {}
}
