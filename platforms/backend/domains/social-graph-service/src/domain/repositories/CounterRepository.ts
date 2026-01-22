import { Counter } from '../models/Counter';

/**
 * Repository interface for counter operations in the social graph.
 * Provides methods for creating, reading, updating, and incrementing/decrementing counters.
 */
export interface CounterRepository {
  /**
   * Create a new counter for a user.
   * @param counter - The counter data to create (excluding updatedAt)
   * @returns The created counter
   */
  create(counter: Omit<Counter, 'updatedAt'>): Promise<Counter>;
  
  /**
   * Find a counter by user ID.
   * @param userId - The ID of the user
   * @returns The counter if found, null otherwise
   */
  findByUserId(userId: string): Promise<Counter | null>;
  
  /**
   * Update a counter by user ID.
   * @param userId - The ID of the user
   * @param updates - The updates to apply to the counter
   * @returns The updated counter
   */
  update(userId: string, updates: Partial<Counter>): Promise<Counter>;
  
  /**
   * Increment the followers count for a user.
   * @param userId - The ID of the user
   * @returns The updated counter
   */
  incrementFollowers(userId: string): Promise<Counter>;
  
  /**
   * Decrement the followers count for a user.
   * @param userId - The ID of the user
   * @returns The updated counter
   */
  decrementFollowers(userId: string): Promise<Counter>;
  
  /**
   * Increment the following count for a user.
   * @param userId - The ID of the user
   * @returns The updated counter
   */
  incrementFollowing(userId: string): Promise<Counter>;
  
  /**
   * Decrement the following count for a user.
   * @param userId - The ID of the user
   * @returns The updated counter
   */
  decrementFollowing(userId: string): Promise<Counter>;
  
  /**
   * Increment the blocked count for a user.
   * @param userId - The ID of the user
   * @returns The updated counter
   */
  incrementBlocked(userId: string): Promise<Counter>;
  
  /**
   * Decrement the blocked count for a user.
   * @param userId - The ID of the user
   * @returns The updated counter
   */
  decrementBlocked(userId: string): Promise<Counter>;
}