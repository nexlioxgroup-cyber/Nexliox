import { AuditLogRepository } from '../domain/repositories/AuditLogRepository';

export class AuditLogCleanupJob {
  constructor(private auditLogRepository: AuditLogRepository) {}

  async execute(): Promise<void> {
    try {
      // Delete audit logs older than 90 days
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      
      const deletedCount = await this.auditLogRepository.deleteOlderThan(ninetyDaysAgo);
      console.log(`Cleaned up ${deletedCount} old audit logs`);
    } catch (error) {
      console.error('Error in AuditLogCleanupJob:', error);
      throw error;
    }
  }
}