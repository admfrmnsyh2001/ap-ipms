import type { DomainEvent } from './DomainEvent.js';
import type { EventListener } from './EventListener.js';

export type StopListenFn = () => void;

export class EventDispatcher {
  private listeners: EventListener[] = [];

  listen(listener: EventListener): StopListenFn {
    this.listeners.push(listener);

    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  dispatch(...evts: DomainEvent[]): void {
    for (const evt of evts) {
      for (const listen of this.listeners) {
        try {
          listen(evt);
        } catch (err) {
          console.error('event dispatch err:', err);
        }
      }
    }
  }
}
