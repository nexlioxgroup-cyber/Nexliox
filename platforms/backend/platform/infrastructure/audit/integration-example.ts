/**
 * Example of how to integrate services with the centralized audit logging service
 */

// Example of how to update a service to use the centralized audit logging service
/*
import { AuditLoggingService } from '@platform/infrastructure/audit/AuditLoggingService';

export class UserService {
  private auditLoggingService: AuditLoggingService;

  constructor(auditLoggingService: AuditLoggingService) {
    this.auditLoggingService = auditLoggingService;
  }

  async createUser(userData: any): Promise<User> {
    try {
      // Create the user
      const user = await this.userRepository.create(userData);
      
      // Log the action
      await this.auditLoggingService.logAction(
        'user_created',
        'user',
        'user-service',
        user.id,
        user.id,
        { email: user.email, name: user.name },
        // IP and user agent would come from the request context
        '192.168.1.1',
        'Mozilla/5.0...'
      );
      
      return user;
    } catch (error) {
      // Log the error
      await this.auditLoggingService.logAction(
        'user_creation_failed',
        'user',
        'user-service',
        undefined,
        undefined,
        { error: error.message, userData },
        '192.168.1.1',
        'Mozilla/5.0...',
        'error'
      );
      
      throw error;
    }
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    try {
      // Update the user
      const user = await this.userRepository.update(userId, updates);
      
      // Log the action
      await this.auditLoggingService.logAction(
        'user_updated',
        'user',
        'user-service',
        userId,
        userId,
        updates,
        '192.168.1.1',
        'Mozilla/5.0...'
      );
      
      return user;
    } catch (error) {
      // Log the error
      await this.auditLoggingService.logAction(
        'user_update_failed',
        'user',
        'user-service',
        userId,
        userId,
        { error: error.message, updates },
        '192.168.1.1',
        'Mozilla/5.0...',
        'error'
      );
      
      throw error;
    }
  }

  async deleteUser(userId: string): Promise<void> {
    try {
      // Delete the user
      await this.userRepository.delete(userId);
      
      // Log the action
      await this.auditLoggingService.logAction(
        'user_deleted',
        'user',
        'user-service',
        userId,
        userId,
        undefined,
        '192.168.1.1',
        'Mozilla/5.0...'
      );
    } catch (error) {
      // Log the error
      await this.auditLoggingService.logAction(
        'user_deletion_failed',
        'user',
        'user-service',
        userId,
        userId,
        { error: error.message },
        '192.168.1.1',
        'Mozilla/5.0...',
        'error'
      );
      
      throw error;
    }
  }
}
*/

// Example of how to update the server bootstrap to include audit logging
/*
import { Pool } from 'pg';
import { AuditLoggingService } from '@platform/infrastructure/audit/AuditLoggingService';
import { PostgreSQLAuditLogRepository } from '@platform/infrastructure/audit/PostgreSQLAuditLogRepository';
import { AuditLogCleanupJob } from '@platform/infrastructure/audit/AuditLogCleanupJob';

// Create database connection pool for audit logs
const auditDbPool = new Pool({
  connectionString: process.env.AUDIT_DATABASE_URL || process.env.DATABASE_URL,
  max: 5,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

// Initialize audit log repository
const auditLogRepository = new PostgreSQLAuditLogRepository(auditDbPool);

// Initialize audit logging service
const auditLoggingService = new AuditLoggingService(auditLogRepository);

// Initialize audit log cleanup job
const auditLogCleanupJob = new AuditLogCleanupJob(auditLoggingService);

// Start the cleanup job (runs every 24 hours, retains logs for 90 days)
auditLogCleanupJob.start(86400000, 90);

// Inject the audit logging service into services
const userService = new UserService(auditLoggingService);
const authService = new AuthService(auditLoggingService);
const paymentService = new PaymentService(auditLoggingService);
*/