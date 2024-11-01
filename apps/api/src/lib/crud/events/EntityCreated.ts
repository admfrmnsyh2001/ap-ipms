import type { DomainEvent } from '../DomainEvent.js';

export class EntityCreated implements DomainEvent {
  readonly name = 'EntityCreated';
  readonly at = new Date();

  constructor(
    readonly collection: string,
    readonly key: string,
    readonly payload: Record<string, unknown>,
  ) {}
}
