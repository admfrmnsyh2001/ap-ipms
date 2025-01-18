import { DomainEvent } from './DomainEvent.js';

export type EventHandler<T extends DomainEvent> = (evt: T) => void | Promise<void>;
