import type { DomainEvent } from '../DomainEvent.js';

export class ItemUpdated implements DomainEvent {
  readonly name = 'ItemUpdated';
  readonly at = new Date();

  constructor(
    readonly collection: string,
    readonly key: string,
    readonly payload: Record<string, unknown>,
  ) {}
}
