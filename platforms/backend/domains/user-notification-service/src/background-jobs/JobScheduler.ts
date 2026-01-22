import { ProcessScheduledNotificationsJob } from './ProcessScheduledNotificationsJob';
import { NotificationCleanupJob } from './NotificationCleanupJob';
import { NotificationRetryJob } from './NotificationRetryJob';
import { NotificationArchivingJob } from './NotificationArchivingJob';
import { PreferenceMigrationJob } from './PreferenceMigrationJob';
import { NotificationRepository } from '../domain/repositories/NotificationRepository';
import { NotificationPreferenceRepository } from '../domain/repositories/NotificationPreferenceRepository';
import { NotificationTemplateRepository } from '../domain/repositories/NotificationTemplateRepository';

export class JobScheduler {
  private scheduledNotificationsJob: ProcessScheduledNotificationsJob;
  private cleanupJob: NotificationCleanupJob;
  private retryJob: NotificationRetryJob;
  private archivingJob: NotificationArchivingJob;
  private preferenceMigrationJob: PreferenceMigrationJob;
  
  private intervals: NodeJS.Timeout[] = [];

  constructor(
    notificationRepository: NotificationRepository,
    preferenceRepository: NotificationPreferenceRepository,
    templateRepository: NotificationTemplateRepository
  ) {
    this.scheduledNotificationsJob = new ProcessScheduledNotificationsJob(notificationRepository);
    this.cleanupJob = new NotificationCleanupJob(notificationRepository);
    this.retryJob = new NotificationRetryJob(notificationRepository);
    this.archivingJob = new NotificationArchivingJob(notificationRepository);
    this.preferenceMigrationJob = new PreferenceMigrationJob(preferenceRepository);
  }

  start(): void {
    console.log('Starting background job scheduler...');
    
    // Run scheduled notifications job every minute
    const scheduledNotificationsInterval = setInterval(async () => {
      try {
        await this.scheduledNotificationsJob.run();
      } catch (error) {
        console.error('Error in scheduled notifications job:', error);
      }
    }, 60 * 1000); // 1 minute
    
    // Run cleanup job every hour
    const cleanupInterval = setInterval(async () => {
      try {
        await this.cleanupJob.run();
      } catch (error) {
        console.error('Error in cleanup job:', error);
      }
    }, 60 * 60 * 1000); // 1 hour
    
    // Run retry job every 5 minutes
    const retryInterval = setInterval(async () => {
      try {
        await this.retryJob.run();
      } catch (error) {
        console.error('Error in retry job:', error);
      }
    }, 5 * 60 * 1000); // 5 minutes
    
    // Run archiving job every day
    const archivingInterval = setInterval(async () => {
      try {
        await this.archivingJob.run();
      } catch (error) {
        console.error('Error in archiving job:', error);
      }
    }, 24 * 60 * 60 * 1000); // 24 hours
    
    // Run preference migration job every week
    const preferenceMigrationInterval = setInterval(async () => {
      try {
        await this.preferenceMigrationJob.run();
      } catch (error) {
        console.error('Error in preference migration job:', error);
      }
    }, 7 * 24 * 60 * 60 * 1000); // 7 days
    
    // Store intervals for cleanup
    this.intervals.push(
      scheduledNotificationsInterval, 
      cleanupInterval, 
      retryInterval, 
      archivingInterval,
      preferenceMigrationInterval
    );
    
    console.log('Background job scheduler started');
  }

  stop(): void {
    console.log('Stopping background job scheduler...');
    
    // Clear all intervals
    for (const interval of this.intervals) {
      clearInterval(interval);
    }
    
    this.intervals = [];
    
    console.log('Background job scheduler stopped');
  }
}