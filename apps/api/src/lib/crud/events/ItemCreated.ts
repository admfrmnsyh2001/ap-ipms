import type { DomainEvent } from '@lib/fw/DomainEvent.js';
import type { Item } from '../Item.js';

export class ItemCreated implements DomainEvent {
  readonly name = 'ItemCreated';
  readonly at = new Date();

  constructor(
    readonly collection: string,
    readonly key: string,
    readonly payload: Item,
  ) {}
}
