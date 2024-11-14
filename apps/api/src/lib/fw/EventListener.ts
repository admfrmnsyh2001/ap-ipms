import type { DomainEvent } from './DomainEvent.js';

export type EventListener = <TEvent extends DomainEvent>(evt: TEvent) => void;
