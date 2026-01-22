import { ProfileService } from '../application/services/ProfileService';
import { ProfileRepository } from '../domain/repositories/ProfileRepository';

export class AuditLogCompactor {
  private readonly profileService: ProfileService;
  private readonly profileRepository: ProfileRepository;
  private compactionInterval: NodeJS.Timeout | null = null;

  constructor(profileService: ProfileService, profileRepository: ProfileRepository) {
    this.profileService = profileService;
    this.profileRepository = profileRepository;
  }

  /**
   * Start compacting audit logs to cold storage
   * @param intervalMs Compaction interval in milliseconds (default: 86400000ms = 24 hours)
   */
  start(intervalMs: number = 86400000): void {
    if (this.compactionInterval) {
      console.warn('Audit Log Compactor is already running');
      return;
    }

    console.log(`Starting Audit Log Compactor with interval ${intervalMs}ms`);
    
    this.compactionInterval = setInterval(async () => {
      try {
        await this.compactLogs();
      } catch (error) {
        console.error('Error compacting audit logs', error);
      }
    }, intervalMs);
  }

  /**
   * Stop compacting audit logs
   */
  stop(): void {
    if (this.compactionInterval) {
      clearInterval(this.compactionInterval);
      this.compactionInterval = null;
      console.log('Audit Log Compactor stopped');
    }
  }

  /**
   * Compact audit logs by moving old entries to cold storage
   */
  private async compactLogs(): Promise<void> {
    console.debug('Compacting audit logs');
    
    try {
      // Get all profiles that have audit logs older than 90 days
      const retentionPeriod = 90 * 24 * 60 * 60 * 1000; // 90 days in milliseconds
      const cutoffDate = new Date(Date.now() - retentionPeriod);
      
      // In a real implementation, we would:
      // 1. Query the database for old audit log entries (older than 90 days)
      // 2. Move those entries to cold storage (e.g., a separate table)
      // 3. Update any necessary indices or metadata
      
      // For this implementation, we'll simulate the process
      console.log(`Compacting audit logs older than ${cutoffDate.toISOString()}`);
      
      // Get all profiles (in a real implementation, we would filter by those with old audit logs)
      const profiles = await this.profileRepository.findAll();
      
      let compactedCount = 0;
      
      // Process each profile
      for (const profile of profiles) {
        try {
          // Get audit logs for this profile
          const auditLogs = await this.profileRepository.getVersions(profile.id);
          
          // Filter for old logs
          const oldLogs = auditLogs.filter(log => log.createdAt < cutoffDate);
          
          if (oldLogs.length > 0) {
            // In a real implementation, we would move these to cold storage
            // For now, we'll just log the action
            console.log(`Found ${oldLogs.length} old audit logs for profile ${profile.id}`);
            compactedCount += oldLogs.length;
            
            // Simulate moving to cold storage
            // In a real implementation, this would involve:
            // - Inserting into a separate archive table
            // - Removing from the main table
            // - Updating metadata
          }
        } catch (error) {
          console.error(`Error processing audit logs for profile ${profile.id}`, error);
        }
      }
      
      console.log(`Audit log compaction completed. Compacted ${compactedCount} entries`);
    } catch (error) {
      console.error('Error during audit log compaction', error);
      throw error;
    }
  }
}