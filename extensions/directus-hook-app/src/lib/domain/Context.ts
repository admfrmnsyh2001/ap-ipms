import type knex from 'knex';
import type { DomainEvent } from './DomainEvent.js';
import type { EventHandler } from './EventHandler.js';
import type { Repository } from './Repository.js';

export interface Logger {
  info(v: unknown): void;
}

export interface Emitter {
  emitAction(name: string, evt: DomainEvent): void;
  onAction<T extends DomainEvent>(name: string, fn: EventHandler<T>): void;
}

export interface Services {
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  ItemsService: new <T = any>(
    collection: string,
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    opts: any,
  ) => Repository<T>;
}

export interface Context {
  database: knex.Knex;
  logger: Logger;
  emitter: Emitter;
  getSchema: () => unknown;
  services: Services;
  env: Record<string, string>;
}
