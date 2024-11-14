import type { DomainEvent } from '@lib/fw/DomainEvent.js';

export class ItemDeleted implements DomainEvent {
  readonly name = 'ItemDeleted';
  readonly at = new Date();

  constructor(
    readonly collection: string,
    readonly key: string,
  ) {}
}
