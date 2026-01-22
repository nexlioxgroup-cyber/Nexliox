/**
 * Data Subject Request (DSR) Domain Model
 */

export type DSRType = 'export' | 'delete' | 'correct';
export type DSRStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface DSRScope {
  include_settings?: boolean;
  include_consent_audit?: boolean;
  include_dsr_history?: boolean;
  custom_filters?: Record<string, any>;
}

export class DSRRequest {
  constructor(
    public id: string,
    public user_id: string,
    public type: DSRType,
    public scope: DSRScope,
    public status: DSRStatus,
    public requested_at: Date,
    public completed_at: Date | null,
    public region: string
  ) {}

  /**
   * Mark request as processing
   */
  markAsProcessing(): void {
    this.status = 'processing';
  }

  /**
   * Mark request as completed
   */
  markAsCompleted(): void {
    this.status = 'completed';
    this.completed_at = new Date();
  }

  /**
   * Mark request as failed
   */
  markAsFailed(): void {
    this.status = 'failed';
    this.completed_at = new Date();
  }

  /**
   * Check if request is completed
   */
  isCompleted(): boolean {
    return this.status === 'completed';
  }

  /**
   * Check if request has failed
   */
  hasFailed(): boolean {
    return this.status === 'failed';
  }
}