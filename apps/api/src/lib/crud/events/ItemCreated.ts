import type { DomainEvent } from '../DomainEvent.js';

export class ItemCreated implements DomainEvent {
  readonly name = 'ItemCreated';
  readonly at = new Date();

  constructor(
    readonly collection: string,
    readonly key: string,
    readonly payload: Record<string, unknown>,
  ) {}
}
