import type { DomainEvent } from '../DomainEvent.js';

export class EntityUpdated implements DomainEvent {
  readonly name = 'EntityUpdated';
  readonly at = new Date();

  constructor(
    readonly collection: string,
    readonly key: string,
    readonly payload: Record<string, unknown>,
  ) {}
}
