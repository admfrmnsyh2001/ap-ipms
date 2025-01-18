import { Context } from './Context.js';
import { DomainEvent } from './DomainEvent.js';
import { EventHandler } from './EventHandler.js';

export function onEvent<T extends DomainEvent>(ctx: Context, eventName: string, eventHandler: EventHandler<T>) {
  ctx.emitter.onAction(eventName, eventHandler);
}
