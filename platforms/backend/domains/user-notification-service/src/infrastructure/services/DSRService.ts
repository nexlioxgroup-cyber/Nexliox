import { NotificationRepository } from '../../domain/repositories/NotificationRepository';
import { NotificationPreferenceRepository } from '../../domain/repositories/NotificationPreferenceRepository';
import { AuditLoggingService } from './AuditLoggingService';

export interface DSRRequest {
  id: string;
  userId: string;
  type: 'export' | 'delete' | 'correct';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  requestedAt: Date;
  completedAt?: Date;
  dataSize?: number; // For export requests
  reason?: string; // For delete requests
}

export class DSRService {
  private auditLoggingService: AuditLoggingService;

  constructor(
    private notificationRepository: NotificationRepository,
    private preferenceRepository: NotificationPreferenceRepository
  ) {
    this.auditLoggingService = new AuditLoggingService();
  }

  /**
   * Create a DSR request
   * @param userId The user ID
   * @param type The type of request
   * @param reason Optional reason for deletion
   * @returns The created DSR request
   */
  async createDSRRequest(
    userId: string,
    type: 'export' | 'delete' | 'correct',
    reason?: string
  ): Promise<DSRRequest> {
    const dsrRequest: DSRRequest = {
      id: this.generateId(),
      userId,
      type,
      status: 'pending',
      requestedAt: new Date(),
      reason
    };

    // Log the DSR request creation
    await this.auditLoggingService.logNotificationAction(
      'dsr_request_created',
      userId,
      `DSR ${type} request created`,
      {
        dsrRequestId: dsrRequest.id,
        type,
        reason
      }
    );

    return dsrRequest;
  }

  /**
   * Process a DSR export request
   * @param dsrRequest The DSR request to process
   * @returns The exported data
   */
  async processExportRequest(dsrRequest: DSRRequest): Promise<any> {
    if (dsrRequest.type !== 'export') {
      throw new Error('Invalid request type for export');
    }

    // Update status to processing
    dsrRequest.status = 'processing';

    try {
      // Export user notifications
      const notifications = await this.notificationRepository.findByUserId(dsrRequest.userId);
      
      // Export user preferences
      const preferences = await this.preferenceRepository.findByUserId(dsrRequest.userId);
      
      // Export audit logs
      const auditLogs = await this.auditLoggingService.exportUserAuditLogs(dsrRequest.userId);
      
      const exportData = {
        userId: dsrRequest.userId,
        notifications,
        preferences,
        auditLogs,
        exportDate: new Date().toISOString()
      };

      // Update request with completion details
      dsrRequest.status = 'completed';
      dsrRequest.completedAt = new Date();
      dsrRequest.dataSize = JSON.stringify(exportData).length;

      // Log completion
      await this.auditLoggingService.logNotificationAction(
        'dsr_export_completed',
        dsrRequest.userId,
        `DSR export request ${dsrRequest.id} completed`,
        {
          dsrRequestId: dsrRequest.id,
          dataSize: dsrRequest.dataSize
        }
      );

      return exportData;
    } catch (error: any) {
      dsrRequest.status = 'failed';
      dsrRequest.completedAt = new Date();

      // Log failure
      await this.auditLoggingService.logNotificationAction(
        'dsr_export_failed',
        dsrRequest.userId,
        `DSR export request ${dsrRequest.id} failed`,
        {
          dsrRequestId: dsrRequest.id,
          error: error.message || 'Unknown error'
        }
      );

      throw error;
    }
  }

  /**
   * Process a DSR deletion request
   * @param dsrRequest The DSR request to process
   * @returns True if deletion was successful
   */
  async processDeletionRequest(dsrRequest: DSRRequest): Promise<boolean> {
    if (dsrRequest.type !== 'delete') {
      throw new Error('Invalid request type for deletion');
    }

    // Update status to processing
    dsrRequest.status = 'processing';

    try {
      // Check for legal holds or retention requirements
      const canDelete = await this.checkDeletionEligibility(dsrRequest.userId);
      
      if (!canDelete) {
        throw new Error('User data cannot be deleted due to legal holds or retention requirements');
      }

      // Delete user notifications
      const notifications = await this.notificationRepository.findByUserId(dsrRequest.userId);
      for (const notification of notifications) {
        await this.notificationRepository.delete(notification.id);
      }
      
      // Delete user preferences
      try {
        await this.preferenceRepository.delete(dsrRequest.userId);
      } catch (error) {
        // Preferences might not exist, which is fine
        console.log('No preferences found to delete for user', dsrRequest.userId);
      }

      // Update request with completion details
      dsrRequest.status = 'completed';
      dsrRequest.completedAt = new Date();

      // Log completion
      await this.auditLoggingService.logNotificationAction(
        'dsr_deletion_completed',
        dsrRequest.userId,
        `DSR deletion request ${dsrRequest.id} completed`,
        {
          dsrRequestId: dsrRequest.id,
          notificationsDeleted: notifications.length
        }
      );

      return true;
    } catch (error: any) {
      dsrRequest.status = 'failed';
      dsrRequest.completedAt = new Date();

      // Log failure
      await this.auditLoggingService.logNotificationAction(
        'dsr_deletion_failed',
        dsrRequest.userId,
        `DSR deletion request ${dsrRequest.id} failed`,
        {
          dsrRequestId: dsrRequest.id,
          error: error.message || 'Unknown error'
        }
      );

      throw error;
    }
  }

  /**
   * Process a DSR correction request
   * @param dsrRequest The DSR request to process
   * @param corrections The corrections to apply
   * @returns True if correction was successful
   */
  async processCorrectionRequest(
    dsrRequest: DSRRequest,
    corrections: Partial<any>
  ): Promise<boolean> {
    if (dsrRequest.type !== 'correct') {
      throw new Error('Invalid request type for correction');
    }

    // Update status to processing
    dsrRequest.status = 'processing';

    try {
      // For now, we only support correcting preferences
      if (corrections.preferences) {
        const existingPreferences = await this.preferenceRepository.findByUserId(dsrRequest.userId);
        
        if (existingPreferences) {
          await this.preferenceRepository.update(dsrRequest.userId, corrections.preferences);
        } else {
          // Create new preferences with corrected data
          await this.preferenceRepository.create({
            userId: dsrRequest.userId,
            pushEnabled: corrections.preferences.pushEnabled ?? true,
            emailEnabled: corrections.preferences.emailEnabled ?? true,
            smsEnabled: corrections.preferences.smsEnabled ?? true,
            metadata: corrections.preferences.metadata
          });
        }
      }

      // Update request with completion details
      dsrRequest.status = 'completed';
      dsrRequest.completedAt = new Date();

      // Log completion
      await this.auditLoggingService.logNotificationAction(
        'dsr_correction_completed',
        dsrRequest.userId,
        `DSR correction request ${dsrRequest.id} completed`,
        {
          dsrRequestId: dsrRequest.id,
          corrections: Object.keys(corrections)
        }
      );

      return true;
    } catch (error: any) {
      dsrRequest.status = 'failed';
      dsrRequest.completedAt = new Date();

      // Log failure
      await this.auditLoggingService.logNotificationAction(
        'dsr_correction_failed',
        dsrRequest.userId,
        `DSR correction request ${dsrRequest.id} failed`,
        {
          dsrRequestId: dsrRequest.id,
          error: error.message || 'Unknown error'
        }
      );

      throw error;
    }
  }

  /**
   * Check if a user's data can be deleted based on legal holds or retention requirements
   * @param userId The user ID
   * @returns True if deletion is allowed, false otherwise
   */
  private async checkDeletionEligibility(userId: string): Promise<boolean> {
    // In a real implementation, we would check:
    // 1. Legal holds (court orders, regulatory requirements)
    // 2. Retention policies (financial data, audit logs, etc.)
    // 3. Ongoing investigations or disputes
    
    // For this example, we'll assume deletion is allowed after 90 days
    // and there are no legal holds
    
    console.log(`Checking deletion eligibility for user ${userId}`);
    
    // Check if user has any recent notifications (within 90 days)
    const notifications = await this.notificationRepository.findByUserId(userId);
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    
    const recentNotifications = notifications.filter(n => 
      n.createdAt > ninetyDaysAgo
    );
    
    if (recentNotifications.length > 0) {
      console.log(`User ${userId} has ${recentNotifications.length} recent notifications, deferring deletion`);
      return false;
    }
    
    // In a real implementation, we would also check for:
    // - Legal holds
    // - Financial data retention requirements
    // - Audit log retention requirements
    
    console.log(`User ${userId} is eligible for deletion`);
    return true;
  }

  /**
   * Get a DSR request by ID
   * @param id The DSR request ID
   * @returns The DSR request or null if not found
   */
  async getDSRRequestById(id: string): Promise<DSRRequest | null> {
    // In a real implementation, we would query a DSR request database
    // For this example, we'll return null
    console.log(`Getting DSR request ${id}`);
    return null;
  }

  /**
   * List DSR requests for a user
   * @param userId The user ID
   * @returns Array of DSR requests
   */
  async listDSRRequestsByUser(userId: string): Promise<DSRRequest[]> {
    // In a real implementation, we would query a DSR request database
    // For this example, we'll return an empty array
    console.log(`Listing DSR requests for user ${userId}`);
    return [];
  }

  private generateId(): string {
    return 'dsr-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  }
}
