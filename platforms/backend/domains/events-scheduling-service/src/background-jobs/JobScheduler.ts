import { ReminderDispatchJob } from './ReminderDispatchJob';
import { TicketIssuanceJob } from './TicketIssuanceJob';
import { ScheduledJobExecutor } from './ScheduledJobExecutor';
import { ExpiredRSVPCleanupJob } from './ExpiredRSVPCleanupJob';

export class JobScheduler {
  private intervals: NodeJS.Timeout[] = [];
  
  constructor(
    private reminderDispatchJob: ReminderDispatchJob,
    private ticketIssuanceJob: TicketIssuanceJob,
    private scheduledJobExecutor: ScheduledJobExecutor,
    private expiredRSVPCleanupJob: ExpiredRSVPCleanupJob
  ) {}

  start(): void {
    console.log('Starting background job scheduler...');
    
    // Run reminder dispatch job every 15 minutes
    const reminderInterval = setInterval(async () => {
      try {
        await this.reminderDispatchJob.run();
      } catch (error) {
        console.error('Error in reminder dispatch job:', error);
      }
    }, 15 * 60 * 1000); // 15 minutes
    
    // Run ticket issuance job every 5 minutes
    const ticketInterval = setInterval(async () => {
      try {
        await this.ticketIssuanceJob.run();
      } catch (error) {
        console.error('Error in ticket issuance job:', error);
      }
    }, 5 * 60 * 1000); // 5 minutes
    
    // Run scheduled job executor every minute
    const scheduledJobInterval = setInterval(async () => {
      try {
        await this.scheduledJobExecutor.run();
      } catch (error) {
        console.error('Error in scheduled job executor:', error);
      }
    }, 60 * 1000); // 1 minute
    
    // Run expired RSVP cleanup job every hour
    const cleanupInterval = setInterval(async () => {
      try {
        await this.expiredRSVPCleanupJob.run();
      } catch (error) {
        console.error('Error in expired RSVP cleanup job:', error);
      }
    }, 60 * 60 * 1000); // 1 hour
    
    // Store intervals for cleanup
    this.intervals.push(reminderInterval, ticketInterval, scheduledJobInterval, cleanupInterval);
    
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