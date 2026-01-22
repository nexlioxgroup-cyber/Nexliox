import { EventEmitter } from 'events';

class LocalEventBus extends EventEmitter {}

export const localEventBus = new LocalEventBus();
