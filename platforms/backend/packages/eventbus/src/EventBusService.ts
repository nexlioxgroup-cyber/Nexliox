export interface EventBusEvent {
  type: string;
  payload?: Record<string, any>;
  timestamp?: Date;
  source?: string;
}

type EventHandler = (event: EventBusEvent) => void | Promise<void>;

export class EventBusService {
  private static instance: EventBusService;
  private eventListeners: Map<string, Set<EventHandler>> = new Map();

  private constructor() {}

  static getInstance(): EventBusService {
    if (!EventBusService.instance) {
      EventBusService.instance = new EventBusService();
    }
    return EventBusService.instance;
  }

  emit(event: EventBusEvent): void {
    const handlers = this.eventListeners.get(event.type);
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          const result = handler(event);
          if (result instanceof Promise) {
            result.catch((error) => {
              console.error(`Error in event handler for ${event.type}:`, error);
            });
          }
        } catch (error) {
          console.error(`Error in event handler for ${event.type}:`, error);
        }
      });
    }

    // Emit to wildcard listeners
    if (event.type !== '*') {
      const wildcardHandlers = this.eventListeners.get('*');
      if (wildcardHandlers) {
        wildcardHandlers.forEach((handler) => {
          try {
            const result = handler(event);
            if (result instanceof Promise) {
              result.catch((error) => {
                console.error(`Error in wildcard event handler:`, error);
              });
            }
          } catch (error) {
            console.error(`Error in wildcard event handler:`, error);
          }
        });
      }
    }
  }

  on(eventType: string, handler: EventHandler): void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, new Set());
    }
    this.eventListeners.get(eventType)!.add(handler);
  }

  once(eventType: string, handler: EventHandler): void {
    const wrappedHandler: EventHandler = (event) => {
      this.off(eventType, wrappedHandler);
      return handler(event);
    };
    this.on(eventType, wrappedHandler);
  }

  off(eventType: string, handler: EventHandler): void {
    const handlers = this.eventListeners.get(eventType);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.eventListeners.delete(eventType);
      }
    }
  }

  removeAllListeners(eventType?: string): void {
    if (eventType) {
      this.eventListeners.delete(eventType);
    } else {
      this.eventListeners.clear();
    }
  }

  listeners(eventType: string): Function[] {
    const handlers = this.eventListeners.get(eventType);
    return handlers ? Array.from(handlers) : [];
  }

  listenerCount(eventType: string): number {
    const handlers = this.eventListeners.get(eventType);
    return handlers ? handlers.size : 0;
  }
}

export default EventBusService;
