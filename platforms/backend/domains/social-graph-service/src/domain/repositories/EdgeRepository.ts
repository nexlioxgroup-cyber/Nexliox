import { Edge } from '../models/Edge';

/**
 * Repository interface for edge operations in the social graph.
 * Provides methods for creating, reading, updating, and deleting edges.
 */
export interface EdgeRepository {
  /**
   * Create a new edge in the social graph.
   * @param edge - The edge data to create (excluding id, createdAt, and updatedAt)
   * @returns The created edge
   */
  create(edge: Omit<Edge, 'id' | 'createdAt' | 'updatedAt'>): Promise<Edge>;
  
  /**
   * Find an edge between two users.
   * @param fromUserId - The ID of the user who initiated the relationship
   * @param toUserId - The ID of the user who is the target of the relationship
   * @returns The edge if found, null otherwise
   */
  findByUsers(fromUserId: string, toUserId: string): Promise<Edge | null>;
  
  /**
   * Find edges for a user by type.
   * @param userId - The ID of the user
   * @param type - The type of edges to find
   * @param limit - The maximum number of edges to return
   * @param offset - The offset for pagination
   * @returns Array of edges
   */
  findByUserAndType(userId: string, type: string, limit: number, offset: number): Promise<Edge[]>;
  
  /**
   * Delete an edge by ID.
   * @param id - The ID of the edge to delete
   */
  delete(id: string): Promise<void>;
  
  /**
   * Update an edge by ID.
   * @param id - The ID of the edge to update
   * @param updates - The updates to apply to the edge
   * @returns The updated edge
   */
  update(id: string, updates: Partial<Edge>): Promise<Edge>;
  
  /**
   * Check if an edge exists between two users of a specific type.
   * @param fromUserId - The ID of the user who initiated the relationship
   * @param toUserId - The ID of the user who is the target of the relationship
   * @param type - The type of edge to check for
   * @returns True if the edge exists, false otherwise
   */
  exists(fromUserId: string, toUserId: string, type: string): Promise<boolean>;
  
  /**
   * Get followers for a user.
   * @param userId - The ID of the user
   * @param limit - The maximum number of followers to return
   * @param offset - The offset for pagination
   * @returns Array of edges representing followers
   */
  getFollowers(userId: string, limit: number, offset: number): Promise<Edge[]>;
  
  /**
   * Get users that a user is following.
   * @param userId - The ID of the user
   * @param limit - The maximum number of following to return
   * @param offset - The offset for pagination
   * @returns Array of edges representing following
   */
  getFollowing(userId: string, limit: number, offset: number): Promise<Edge[]>;
  
  /**
   * Get mutual connections for a user.
   * @param userId - The ID of the user
   * @param limit - The maximum number of mutuals to return
   * @param offset - The offset for pagination
   * @returns Array of edges representing mutual connections
   */
  getMutuals(userId: string, limit: number, offset: number): Promise<Edge[]>;
  
  /**
   * Get recent following for a user since a specific date.
   * @param userId - The ID of the user
   * @param since - The date to get following since
   * @returns Array of edges representing recent following
   */
  getRecentFollowing(userId: string, since: Date): Promise<Edge[]>;
}