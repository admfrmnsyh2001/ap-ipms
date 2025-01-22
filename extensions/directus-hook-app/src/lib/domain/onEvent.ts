import type { Context } from './Context.js';
import type { DomainEvent } from './DomainEvent.js';
import type { EventHandler } from './EventHandler.js';

export function onEvent<T extends DomainEvent>(ctx: Context, eventName: string, eventHandler: EventHandler<T>) {
  ctx.emitter.onAction(eventName, eventHandler);
}
