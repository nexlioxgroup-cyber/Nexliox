/**
 * Base service class that provides common functionality for all services
 * This eliminates repeated code patterns across services
 */

export interface EventBus {
  publish(topic: string, event: any): Promise<void>;
}

export interface CacheService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  delete(key: string): Promise<void>;
}

export interface MetricsService {
  recordLatency(operation: string, latencySeconds: number): void;
  incrementCounter(metric: string, value?: number): void;
  recordGauge(metric: string, value: number): void;
}

export interface Logger {
  info(message: string, ...args: any[]): void;
  error(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  debug(message: string, ...args: any[]): void;
}

export class BaseService {
  protected eventBus: EventBus | null = null;
  protected cacheService: CacheService | null = null;
  protected metricsService: MetricsService | null = null;
  protected logger: Logger | null = null;

  /**
   * Set the event bus for this service
   */
  setEventBus(eventBus: EventBus): void {
    this.eventBus = eventBus;
  }

  /**
   * Set the cache service for this service
   */
  setCacheService(cacheService: CacheService): void {
    this.cacheService = cacheService;
  }

  /**
   * Set the metrics service for this service
   */
  setMetricsService(metricsService: MetricsService): void {
    this.metricsService = metricsService;
  }

  /**
   * Set the logger for this service
   */
  setLogger(logger: Logger): void {
    this.logger = logger;
  }

  /**
   * Publish an event to the event bus
   */
  protected async publishEvent(eventType: string, payload: any, userId?: string): Promise<void> {
    if (this.eventBus) {
      try {
        const event = {
          id: this.generateUUID(),
          type: eventType,
          payload,
          timestamp: new Date(),
          userId
        };
        
        await this.eventBus.publish('service-events', event);
      } catch (error) {
        this.logger?.error(`Failed to publish event ${eventType}`, error);
      }
    } else {
      // Fallback to console logging when no event bus is configured
      this.logger?.debug(`Event: ${eventType}`, { ...payload, userId });
    }
  }

  /**
   * Get an item from cache with optional fallback function
   */
  protected async getCachedOrFetch<T>(
    cacheKey: string,
    fetchFn: () => Promise<T>,
    ttlSeconds: number = 300
  ): Promise<T> {
    // Try to get from cache first
    if (this.cacheService) {
      const cachedValue = await this.cacheService.get<T>(cacheKey);
      if (cachedValue !== null && cachedValue !== undefined) {
        return cachedValue;
      }
    }

    // Fetch the value
    const startTime = Date.now();
    try {
      const value = await fetchFn();
      
      // Cache the value
      if (this.cacheService && value !== null && value !== undefined) {
        await this.cacheService.set(cacheKey, value, ttlSeconds);
      }
      
      // Record metrics
      if (this.metricsService) {
        const latency = (Date.now() - startTime) / 1000;
        this.metricsService.recordLatency(`${cacheKey}-fetch`, latency);
      }
      
      return value;
    } catch (error) {
      // Record metrics
      if (this.metricsService) {
        const latency = (Date.now() - startTime) / 1000;
        this.metricsService.recordLatency(`${cacheKey}-fetch`, latency);
      }
      
      throw error;
    }
  }

  /**
   * Execute a function with latency tracking
   */
  protected async withLatencyTracking<T>(
    operationName: string,
    fn: () => Promise<T>
  ): Promise<T> {
    const startTime = Date.now();
    try {
      const result = await fn();
      
      // Record metrics
      if (this.metricsService) {
        const latency = (Date.now() - startTime) / 1000;
        this.metricsService.recordLatency(operationName, latency);
      }
      
      return result;
    } catch (error) {
      // Record metrics
      if (this.metricsService) {
        const latency = (Date.now() - startTime) / 1000;
        this.metricsService.recordLatency(operationName, latency);
      }
      
      throw error;
    }
  }

  /**
   * Increment a counter metric
   */
  protected incrementCounter(metric: string, value: number = 1): void {
    if (this.metricsService) {
      this.metricsService.incrementCounter(metric, value);
    }
  }

  /**
   * Record a gauge metric
   */
  protected recordGauge(metric: string, value: number): void {
    if (this.metricsService) {
      this.metricsService.recordGauge(metric, value);
    }
  }

  /**
   * Generate a UUID (simple implementation)
   */
  protected generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Validate that a value is not null or undefined
   */
  protected validateRequired<T>(value: T | null | undefined, fieldName: string): T {
    if (value === null || value === undefined) {
      throw new Error(`${fieldName} is required`);
    }
    return value;
  }

  /**
   * Validate string length
   */
  protected validateStringLength(value: string, fieldName: string, minLength: number, maxLength: number): void {
    if (value.length < minLength || value.length > maxLength) {
      throw new Error(`${fieldName} must be between ${minLength} and ${maxLength} characters`);
    }
  }
}