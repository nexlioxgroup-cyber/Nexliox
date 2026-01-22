import CircuitBreaker, { CircuitBreakerOptions } from "./CircuitBreaker";

/**
 * CircuitBreakerManager - Manages circuit breakers for different services
 */
class CircuitBreakerManager {
  private static instance: CircuitBreakerManager;
  private circuitBreakers: Map<string, CircuitBreaker> = new Map();

  private constructor() {}

  public static getInstance(): CircuitBreakerManager {
    if (!CircuitBreakerManager.instance) {
      CircuitBreakerManager.instance = new CircuitBreakerManager();
    }
    return CircuitBreakerManager.instance;
  }

  /**
   * Get or create a circuit breaker for a service
   * @param serviceName Name of the service
   * @param options Circuit breaker options
   * @returns CircuitBreaker instance
   */
  getCircuitBreaker(serviceName: string, options?: CircuitBreakerOptions): CircuitBreaker {
    if (!this.circuitBreakers.has(serviceName)) {
      const breaker = new CircuitBreaker(options);
      this.circuitBreakers.set(serviceName, breaker);
      return breaker;
    }
    
    return this.circuitBreakers.get(serviceName)!;
  }

  /**
   * Execute a function with circuit breaker protection for a specific service
   * @param serviceName Name of the service
   * @param fn Function to execute
   * @param options Circuit breaker options
   * @returns Promise with the result of the function
   */
  async executeWithBreaker<T>(
    serviceName: string, 
    fn: () => Promise<T>, 
    options?: CircuitBreakerOptions
  ): Promise<T> {
    const breaker = this.getCircuitBreaker(serviceName, options);
    return await breaker.execute(fn);
  }

  /**
   * Get all circuit breakers
   * @returns Map of service names to circuit breakers
   */
  getAllCircuitBreakers(): Map<string, CircuitBreaker> {
    return new Map(this.circuitBreakers);
  }

  /**
   * Reset all circuit breakers
   */
  resetAll(): void {
    for (const breaker of this.circuitBreakers.values()) {
      breaker.reset();
    }
  }

  /**
   * Close all circuit breakers
   */
  closeAll(): void {
    for (const breaker of this.circuitBreakers.values()) {
      breaker.close();
    }
  }

  /**
   * Get circuit breaker statistics
   */
  getStatistics(): Record<string, { state: string; failureCount: number; successCount: number }> {
    const stats: Record<string, { state: string; failureCount: number; successCount: number }> = {};
    
    for (const [serviceName, breaker] of this.circuitBreakers.entries()) {
      stats[serviceName] = {
        state: breaker.getState(),
        failureCount: breaker.getFailureCount(),
        successCount: breaker.getSuccessCount()
      };
    }
    
    return stats;
  }
}

export default CircuitBreakerManager;