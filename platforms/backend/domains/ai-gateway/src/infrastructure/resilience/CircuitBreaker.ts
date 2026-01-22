/**
 * CircuitBreaker - Implements the circuit breaker pattern for external service calls
 * 
 * States:
 * - CLOSED: Normal operation, requests are allowed
 * - OPEN: Failure threshold exceeded, requests are blocked
 * - HALF_OPEN: Test mode, limited requests allowed to check service health
 */

export enum CircuitState {
  CLOSED = "CLOSED",
  OPEN = "OPEN",
  HALF_OPEN = "HALF_OPEN"
}

export interface CircuitBreakerOptions {
  failureThreshold?: number;     // Number of failures before opening circuit (default: 5)
  timeout?: number;              // Time in ms before allowing retry (default: 60000)
  halfOpenAttempts?: number;     // Number of attempts in half-open state (default: 3)
  resetTimeout?: number;         // Time in ms to reset failure count (default: 30000)
}

export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount: number = 0;
  private successCount: number = 0;
  private nextAttemptTime: number = 0;
  private halfOpenSuccessCount: number = 0;
  
  private readonly failureThreshold: number;
  private readonly timeout: number;
  private readonly halfOpenAttempts: number;
  private readonly resetTimeout: number;

  constructor(options: CircuitBreakerOptions = {}) {
    this.failureThreshold = options.failureThreshold ?? 5;
    this.timeout = options.timeout ?? 60000;
    this.halfOpenAttempts = options.halfOpenAttempts ?? 3;
    this.resetTimeout = options.resetTimeout ?? 30000;
  }

  /**
   * Execute a function with circuit breaker protection
   * @param fn Function to execute
   * @returns Promise with the result of the function
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    // Check if we can execute based on current state
    if (this.state === CircuitState.OPEN) {
      if (Date.now() < this.nextAttemptTime) {
        throw new Error("Circuit breaker is OPEN");
      }
      // Transition to HALF_OPEN state
      this.state = CircuitState.HALF_OPEN;
      this.halfOpenSuccessCount = 0;
    }

    try {
      const result = await fn();
      
      // Success - update counters and state
      this.onSuccess();
      
      return result;
    } catch (error) {
      // Failure - update counters and state
      this.onFailure();
      throw error;
    }
  }

  /**
   * Handle successful request
   */
  private onSuccess(): void {
    if (this.state === CircuitState.HALF_OPEN) {
      this.halfOpenSuccessCount++;
      
      // If we've had enough successes, transition to CLOSED
      if (this.halfOpenSuccessCount >= this.halfOpenAttempts) {
        this.state = CircuitState.CLOSED;
        this.failureCount = 0;
      }
    } else {
      // Reset failure count periodically in CLOSED state
      if (this.failureCount > 0) {
        this.failureCount = Math.max(0, this.failureCount - 1);
      }
    }
    
    this.successCount++;
  }

  /**
   * Handle failed request
   */
  private onFailure(): void {
    this.failureCount++;
    
    if (this.state === CircuitState.HALF_OPEN) {
      // Any failure in HALF_OPEN state sends us back to OPEN
      this.state = CircuitState.OPEN;
      this.nextAttemptTime = Date.now() + this.timeout;
    } else if (this.failureCount >= this.failureThreshold) {
      // Transition to OPEN state
      this.state = CircuitState.OPEN;
      this.nextAttemptTime = Date.now() + this.timeout;
    }
  }

  /**
   * Get current circuit state
   */
  getState(): CircuitState {
    return this.state;
  }

  /**
   * Get failure count
   */
  getFailureCount(): number {
    return this.failureCount;
  }

  /**
   * Get success count
   */
  getSuccessCount(): number {
    return this.successCount;
  }

  /**
   * Force circuit to CLOSE state (for testing/administration)
   */
  close(): void {
    this.state = CircuitState.CLOSED;
    this.failureCount = 0;
  }

  /**
   * Force circuit to OPEN state (for testing/administration)
   */
  open(): void {
    this.state = CircuitState.OPEN;
    this.nextAttemptTime = Date.now() + this.timeout;
  }

  /**
   * Reset all counters
   */
  reset(): void {
    this.state = CircuitState.CLOSED;
    this.failureCount = 0;
    this.successCount = 0;
    this.nextAttemptTime = 0;
    this.halfOpenSuccessCount = 0;
  }
}

export default CircuitBreaker;