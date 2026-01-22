/**
 * Consent Audit Domain Model
 */

export class ConsentAudit {
  constructor(
    public id: string,
    public user_id: string,
    public action: string,
    public details: Record<string, any>,
    public timestamp: Date
  ) {}

  /**
   * Get consent audit details
   */
  getDetails(): Record<string, any> {
    return { ...this.details };
  }

  /**
   * Get action type
   */
  getAction(): string {
    return this.action;
  }

  /**
   * Get timestamp
   */
  getTimestamp(): Date {
    return new Date(this.timestamp);
  }
}