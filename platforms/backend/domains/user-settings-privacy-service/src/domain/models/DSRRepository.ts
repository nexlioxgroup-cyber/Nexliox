/**
 * Data Subject Request Repository Interface
 */

import { DSRRequest } from './DSRRequest';

export interface DSRRepository {
  /**
   * Find DSR request by ID
   * @param id DSR request ID
   * @returns DSR request or null if not found
   */
  findById(id: string): Promise<DSRRequest | null>;

  /**
   * Find DSR requests by user ID
   * @param userId User ID
   * @returns Array of DSR requests
   */
  findByUserId(userId: string): Promise<DSRRequest[]>;

  /**
   * Create new DSR request
   * @param request DSR request to create
   * @returns Created DSR request
   */
  create(request: DSRRequest): Promise<DSRRequest>;

  /**
   * Update DSR request
   * @param request DSR request to update
   * @returns Updated DSR request
   */
  update(request: DSRRequest): Promise<DSRRequest>;

  /**
   * Delete DSR request
   * @param id DSR request ID
   */
  delete(id: string): Promise<void>;
}