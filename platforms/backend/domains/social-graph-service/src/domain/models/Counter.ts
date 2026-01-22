/**
 * Represents counter statistics for a user in the social graph.
 * Tracks the number of followers, following, and blocked users.
 */
export interface Counter {
  /** ID of the user these counters belong to */
  userId: string;
  
  /** Number of followers the user has */
  followersCount: number;
  
  /** Number of users the user is following */
  followingCount: number;
  
  /** Number of users the user has blocked */
  blockedCount: number;
  
  /** Timestamp when the counters were last updated */
  updatedAt: Date;
}