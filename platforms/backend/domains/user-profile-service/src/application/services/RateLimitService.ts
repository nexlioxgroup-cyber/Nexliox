export interface RateLimitService {
  /**
   * Check if a user has exceeded their rate limit for profile edits
   * @param userId The user ID
   * @param isVerified Whether the user is verified (affects rate limit)
   * @returns True if the user can make another edit, false if they've exceeded their limit
   */
  canEditProfile(userId: string, isVerified: boolean): Promise<boolean>;
  
  /**
   * Check if a user has exceeded their rate limit for following users
   * @param userId The user ID
   * @returns True if the user can follow another user, false if they've exceeded their limit
   */
  canFollowUser(userId: string): Promise<boolean>;
  
  /**
   * Record a profile edit for rate limiting purposes
   * @param userId The user ID
   */
  recordProfileEdit(userId: string): Promise<void>;
  
  /**
   * Record a follow action for rate limiting purposes
   * @param userId The user ID
   */
  recordFollow(userId: string): Promise<void>;
  
  /**
   * Get the number of profile edits remaining for a user
   * @param userId The user ID
   * @param isVerified Whether the user is verified (affects rate limit)
   * @returns The number of edits remaining
   */
  getEditsRemaining(userId: string, isVerified: boolean): Promise<number>;
  
  /**
   * Get the number of follows remaining for a user
   * @param userId The user ID
   * @returns The number of follows remaining
   */
  getFollowsRemaining(userId: string): Promise<number>;
}