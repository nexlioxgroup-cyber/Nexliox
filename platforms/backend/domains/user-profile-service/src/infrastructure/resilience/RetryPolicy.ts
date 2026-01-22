export interface RetryConfig {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  exponentialBase: number;
  jitter: boolean;
}

export class RetryPolicy {
  static async executeWithRetry<T>(
    operation: () => Promise<T>,
    config: RetryConfig,
    shouldRetry?: (error: Error) => boolean
  ): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        
        // Check if we should retry this error
        if (shouldRetry && !shouldRetry(error as Error)) {
          throw error;
        }
        
        // Don't delay on the last attempt
        if (attempt === config.maxAttempts) {
          break;
        }
        
        // Calculate delay with exponential backoff and optional jitter
        let delay = Math.min(
          config.baseDelay * Math.pow(config.exponentialBase, attempt - 1),
          config.maxDelay
        );
        
        if (config.jitter) {
          delay = delay * (0.5 + Math.random() * 0.5); // 50-100% jitter
        }
        
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError!;
  }
}