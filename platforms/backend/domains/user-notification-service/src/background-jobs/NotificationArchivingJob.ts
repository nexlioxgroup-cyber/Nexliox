import { NotificationRepository } from '../domain/repositories/NotificationRepository';
import { PostgreSQLNotificationRepositoryImpl } from '../infrastructure/repositories/PostgreSQLNotificationRepositoryImpl';
import { Notification } from '../domain/models/Notification';

/**
 * NotificationArchivingJob:
 * Runs periodically to archive notifications older than 30 days from Firestore to PostgreSQL
 * This implements the PERSISTENCE_POLICY: Archive after 30 days
 */
export class NotificationArchivingJob {
  private postgresRepository: PostgreSQLNotificationRepositoryImpl;
  private readonly ARCHIVE_DAYS = 30; // Archive notifications older than 30 days

  constructor(private firestoreRepository: NotificationRepository) {
    this.postgresRepository = new PostgreSQLNotificationRepositoryImpl();
  }

  async run(): Promise<void> {
    console.log('Running notification archiving job...');
    
    try {
      // Archive notifications older than 30 days
      const archivedCount = await this.archiveOldNotifications();
      
      console.log(`Notification archiving job completed successfully. Archived ${archivedCount} notifications.`);
    } catch (error) {
      console.error('Error in notification archiving job:', error);
      throw error;
    } finally {
      // Close the PostgreSQL connection
      try {
        await this.postgresRepository.close();
      } catch (err) {
        console.error('Error closing PostgreSQL connection:', err);
      }
    }
  }

  /**
   * Archive old notifications from Firestore to PostgreSQL
   * 1. Query Firestore for notifications older than 30 days
   * 2. Insert them into PostgreSQL archive table
   * 3. Delete them from Firestore to free up storage
   */
  private async archiveOldNotifications(): Promise<number> {
    try {
      console.log(`Archiving notifications older than ${this.ARCHIVE_DAYS} days...`);
      
      // Calculate cutoff date
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - this.ARCHIVE_DAYS);

      // Query Firestore for old notifications
      // This would need to be implemented in the NotificationRepository if not already present
      const oldNotifications = await this.findOldNotifications(cutoffDate);
      
      if (oldNotifications.length === 0) {
        console.log('No notifications found older than 30 days for archival');
        return 0;
      }

      console.log(`Found ${oldNotifications.length} notifications to archive`);

      // Archive each notification to PostgreSQL
      let successCount = 0;
      let failureCount = 0;

      for (const notification of oldNotifications) {
        try {
          // Insert notification into PostgreSQL archive table
          await this.postgresRepository.create(notification);
          successCount++;

          // Delete from Firestore
          await (this.firestoreRepository as any).delete?.(notification.id);
        } catch (error) {
          console.error(`Failed to archive notification ${notification.id}:`, error);
          failureCount++;
        }
      }

      console.log(`Archiving complete: ${successCount} succeeded, ${failureCount} failed`);
      return successCount;
    } catch (error) {
      console.error('Error during archiving process:', error);
      throw error;
    }
  }

  /**
   * Find notifications older than the specified date
   * Implementation depends on the actual repository interface
   */
  private async findOldNotifications(cutoffDate: Date): Promise<Notification[]> {
    try {
      // If the repository has a findByCreatedBefore method, use it
      if ((this.firestoreRepository as any).findByCreatedBefore) {
        return await (this.firestoreRepository as any).findByCreatedBefore(cutoffDate);
      }

      // Otherwise, fetch all notifications and filter client-side
      // In production, implement server-side filtering for efficiency
      const allNotifications = await (this.firestoreRepository as any).findAll?.() || [];
      
      return allNotifications.filter((n: Notification) => {
        const notificationDate = new Date(n.createdAt);
        return notificationDate < cutoffDate;
      });
    } catch (error) {
      console.error('Error finding old notifications:', error);
      return [];
    }
  }
}