import type { DomainEvent } from '../DomainEvent.js';

export class EntityDeleted implements DomainEvent {
  readonly name = 'EntityDeleted';
  readonly at = new Date();

  constructor(
    readonly collection: string,
    readonly key: string,
  ) {}
}
