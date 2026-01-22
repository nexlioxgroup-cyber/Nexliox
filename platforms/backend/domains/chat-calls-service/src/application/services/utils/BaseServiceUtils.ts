/**
 * Utility functions that provide common functionality for services
 * This eliminates repeated code patterns across service implementations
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

/**
 * Publish an event to the event bus
 */
export async function publishEvent(
  eventBus: EventBus | null,
  logger: Logger | null,
  eventType: string,
  payload: any,
  userId?: string,
): Promise<void> {
  if (eventBus) {
    try {
      const event = {
        id: generateUUID(),
        type: eventType,
        payload,
        timestamp: new Date(),
        userId,
      };

      await eventBus.publish("service-events", event);
    } catch (error) {
      logger?.error(`Failed to publish event ${eventType}`, error);
    }
  } else {
    // Fallback to console logging when no event bus is configured
    logger?.debug(`Event: ${eventType}`, { ...payload, userId });
  }
}

/**
 * Get an item from cache with optional fallback function
 */
export async function getCachedOrFetch<T>(
  cacheService: CacheService | null,
  metricsService: MetricsService | null,
  logger: Logger | null,
  cacheKey: string,
  fetchFn: () => Promise<T>,
  ttlSeconds: number = 300,
): Promise<T> {
  // Try to get from cache first
  if (cacheService) {
    const cachedValue = await cacheService.get<T>(cacheKey);
    if (cachedValue !== null && cachedValue !== undefined) {
      return cachedValue;
    }
  }

  // Fetch the value
  const startTime = Date.now();
  try {
    const value = await fetchFn();

    // Cache the value
    if (cacheService && value !== null && value !== undefined) {
      await cacheService.set(cacheKey, value, ttlSeconds);
    }

    // Record metrics
    if (metricsService) {
      const latency = (Date.now() - startTime) / 1000;
      metricsService.recordLatency(`${cacheKey}-fetch`, latency);
    }

    return value;
  } catch (error) {
    // Record metrics
    if (metricsService) {
      const latency = (Date.now() - startTime) / 1000;
      metricsService.recordLatency(`${cacheKey}-fetch`, latency);
    }

    logger?.error(`Error in getCachedOrFetch for ${cacheKey}`, error);
    throw error;
  }
}

/**
 * Execute a function with latency tracking
 */
export async function withLatencyTracking<T>(
  metricsService: MetricsService | null,
  logger: Logger | null,
  operationName: string,
  fn: () => Promise<T>,
): Promise<T> {
  const startTime = Date.now();
  try {
    const result = await fn();

    // Record metrics
    if (metricsService) {
      const latency = (Date.now() - startTime) / 1000;
      metricsService.recordLatency(operationName, latency);
    }

    return result;
  } catch (error) {
    // Record metrics
    if (metricsService) {
      const latency = (Date.now() - startTime) / 1000;
      metricsService.recordLatency(operationName, latency);
    }

    logger?.error(`Error in withLatencyTracking for ${operationName}`, error);
    throw error;
  }
}

/**
 * Increment a counter metric
 */
export function incrementCounter(
  metricsService: MetricsService | null,
  metric: string,
  value: number = 1,
): void {
  if (metricsService) {
    metricsService.incrementCounter(metric, value);
  }
}

/**
 * Record a gauge metric
 */
export function recordGauge(
  metricsService: MetricsService | null,
  metric: string,
  value: number,
): void {
  if (metricsService) {
    metricsService.recordGauge(metric, value);
  }
}

/**
 * Generate a UUID (simple implementation)
 */
export function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Validate that a value is not null or undefined
 */
export function validateRequired<T>(
  value: T | null | undefined,
  fieldName: string,
): T {
  if (value === null || value === undefined) {
    throw new Error(`${fieldName} is required`);
  }
  return value;
}

/**
 * Validate string length
 */
export function validateStringLength(
  value: string,
  fieldName: string,
  minLength: number,
  maxLength: number,
): void {
  if (value.length < minLength || value.length > maxLength) {
    throw new Error(
      `${fieldName} must be between ${minLength} and ${maxLength} characters`,
    );
  }
}
