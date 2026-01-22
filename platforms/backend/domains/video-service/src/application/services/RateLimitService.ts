export interface RateLimitService {
  /**
   * Check if a user has exceeded their rate limit for video operations
   * @param userId The user ID
   * @param operation The operation being rate limited (upload, view, etc.)
   * @returns True if the user can perform the operation, false if they've exceeded their limit
   */
  canPerformOperation(userId: string, operation: string): Promise<boolean>;
  
  /**
   * Record a video operation for rate limiting purposes
   * @param userId The user ID
   * @param operation The operation being rate limited
   */
  recordOperation(userId: string, operation: string): Promise<void>;
  
  /**
   * Get the number of operations remaining for a user
   * @param userId The user ID
   * @param operation The operation being rate limited
   * @returns The number of operations remaining
   */
  getOperationsRemaining(userId: string, operation: string): Promise<number>;
}