import { CircuitBreaker } from './CircuitBreaker';
import { Bulkhead } from './Bulkhead';
import { RetryPolicy, RetryConfig } from './RetryPolicy';

export class ResilienceService {
  private circuitBreaker: CircuitBreaker;
  private databaseBulkhead: Bulkhead;
  private externalServiceBulkhead: Bulkhead;
  private defaultRetryConfig: RetryConfig;

  constructor() {
    // Initialize resilience patterns
    this.circuitBreaker = new CircuitBreaker(5, 60000, 3);
    this.databaseBulkhead = new Bulkhead(20); // Limit concurrent database operations
    this.externalServiceBulkhead = new Bulkhead(10); // Limit concurrent external service calls
    this.defaultRetryConfig = {
      maxAttempts: 3,
      baseDelay: 1000,
      maxDelay: 10000,
      exponentialBase: 2,
      jitter: true
    };
  }

  async executeWithDatabaseResilience<T>(operation: () => Promise<T>, retryConfig?: RetryConfig): Promise<T> {
    return await this.circuitBreaker.execute(() => 
      this.databaseBulkhead.execute(() => 
        RetryPolicy.executeWithRetry(
          operation,
          retryConfig || this.defaultRetryConfig,
          (error) => error.message.includes('database') || error.message.includes('connection')
        )
      )
    );
  }

  async executeWithExternalServiceResilience<T>(operation: () => Promise<T>, retryConfig?: RetryConfig): Promise<T> {
    return await this.circuitBreaker.execute(() => 
      this.externalServiceBulkhead.execute(() => 
        RetryPolicy.executeWithRetry(
          operation,
          retryConfig || this.defaultRetryConfig,
          (error) => error.message.includes('timeout') || error.message.includes('network')
        )
      )
    );
  }

  getCircuitBreaker(): CircuitBreaker {
    return this.circuitBreaker;
  }

  getDatabaseBulkhead(): Bulkhead {
    return this.databaseBulkhead;
  }

  getExternalServiceBulkhead(): Bulkhead {
    return this.externalServiceBulkhead;
  }
}