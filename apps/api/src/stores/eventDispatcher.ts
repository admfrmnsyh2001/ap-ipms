import { EventDispatcher } from '@lib/crud/EventDispatcher.js';

export const eventDispatcher = new EventDispatcher();

eventDispatcher.listen((evt) => {
  console.info('event', evt);
});
