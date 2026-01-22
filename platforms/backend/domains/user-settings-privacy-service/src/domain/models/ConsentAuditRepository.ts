/**
 * Consent Audit Repository Interface
 */

import { ConsentAudit } from './ConsentAudit';

export interface ConsentAuditRepository {
  /**
   * Find consent audit records by user ID
   * @param userId User ID
   * @param limit Maximum number of records to return
   * @param offset Number of records to skip
   * @returns Array of consent audit records
   */
  findByUserId(userId: string, limit?: number, offset?: number): Promise<ConsentAudit[]>;

  /**
   * Create new consent audit record
   * @param audit Consent audit record to create
   * @returns Created consent audit record
   */
  create(audit: ConsentAudit): Promise<ConsentAudit>;

  /**
   * Delete consent audit records by user ID
   * @param userId User ID
   */
  deleteByUserId(userId: string): Promise<void>;
}