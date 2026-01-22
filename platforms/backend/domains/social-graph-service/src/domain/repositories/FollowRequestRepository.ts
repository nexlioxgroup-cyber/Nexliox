import { FollowRequest } from '../models/FollowRequest';

/**
 * Repository interface for follow request operations in the social graph.
 * Provides methods for creating, reading, updating, and deleting follow requests.
 */
export interface FollowRequestRepository {
  /**
   * Create a new follow request.
   * @param request - The follow request data to create (excluding id, createdAt, and updatedAt)
   * @returns The created follow request
   */
  create(request: Omit<FollowRequest, 'id' | 'createdAt' | 'updatedAt'>): Promise<FollowRequest>;
  
  /**
   * Find a follow request by ID.
   * @param id - The ID of the follow request to find
   * @returns The follow request if found, null otherwise
   */
  findById(id: string): Promise<FollowRequest | null>;
  
  /**
   * Find a follow request between two users.
   * @param fromUserId - The ID of the user who initiated the follow request
   * @param toUserId - The ID of the user who is the target of the follow request
   * @returns The follow request if found, null otherwise
   */
  findByUsers(fromUserId: string, toUserId: string): Promise<FollowRequest | null>;
  
  /**
   * Update a follow request by ID.
   * @param id - The ID of the follow request to update
   * @param updates - The updates to apply to the follow request
   * @returns The updated follow request
   */
  update(id: string, updates: Partial<FollowRequest>): Promise<FollowRequest>;
  
  /**
   * Delete a follow request by ID.
   * @param id - The ID of the follow request to delete
   */
  delete(id: string): Promise<void>;
  
  /**
   * Find pending follow requests for a user.
   * @param toUserId - The ID of the user who is the target of the follow requests
   * @param limit - The maximum number of follow requests to return
   * @param offset - The offset for pagination
   * @returns Array of pending follow requests
   */
  findPendingRequests(toUserId: string, limit: number, offset: number): Promise<FollowRequest[]>;
  
  /**
   * Expire follow requests that are older than the specified date.
   * @param expiryDate - The date to expire follow requests before
   * @returns The number of expired follow requests
   */
  expireRequests(expiryDate: Date): Promise<number>;
  
  /**
   * Get recent follow requests for a user since a specific date.
   * @param fromUserId - The ID of the user who initiated the follow requests
   * @param since - The date to get follow requests since
   * @returns Array of recent follow requests
   */
  getRecentRequests(fromUserId: string, since: Date): Promise<FollowRequest[]>;
}