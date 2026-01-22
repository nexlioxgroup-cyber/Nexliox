import { ScheduledJobService } from '../application/services/ScheduledJobService';
import { EventService } from '../application/services/EventService';
import { RSVPService } from '../application/services/RSVPService';
import { Event, EventStatus } from '../domain/models/Event';
import { RSVP, RSVPStatus } from '../domain/models/RSVP';
import logger from '../infrastructure/observability/logger';
import { backgroundJobDuration, backgroundJobErrors } from '../infrastructure/observability/metrics';

export class ReminderDispatchJob {
  constructor(
    private scheduledJobService: ScheduledJobService,
    private eventService: EventService,
    private rsvpService: RSVPService
  ) {}

  async run(): Promise<void> {
    const start = Date.now();
    try {
      logger.info('Running reminder dispatch job...');
      
      // Find events that are upcoming and need reminders sent
      // Look for events happening in 1 hour
      const oneHourFromNow = new Date(Date.now() + 1000 * 60 * 60);
      const twoHoursFromNow = new Date(Date.now() + 1000 * 60 * 60 * 2);
      
      const upcomingEvents = await this.eventService.getEventsByTimeRange(
        oneHourFromNow,
        twoHoursFromNow
      );
      
      logger.info(`Found ${upcomingEvents.length} upcoming events for reminders`);
      
      // Filter to only published events
      const publishedEvents = upcomingEvents.filter(event => event.status === EventStatus.PUBLISHED);
      
      // Send reminders to attendees of each event
      for (const event of publishedEvents) {
        try {
          await this.sendEventReminders(event);
        } catch (eventError) {
          logger.error(`Error sending reminders for event ${event.id}:`, eventError);
          // Continue processing other events even if one fails
        }
      }
      
      logger.info('Reminder dispatch job completed successfully');
    } catch (error) {
      logger.error('Error in reminder dispatch job:', error);
      backgroundJobErrors.labels('reminder_dispatch').inc();
      throw error;
    } finally {
      const duration = (Date.now() - start) / 1000;
      backgroundJobDuration.labels('reminder_dispatch').observe(duration);
      logger.info('Reminder dispatch job finished', { duration: `${duration}s` });
    }
  }
  
  private async sendEventReminders(event: Event): Promise<void> {
    // Get all confirmed RSVPs for this event
    const rsvps = await this.rsvpService.getRSVPsByEvent(event.id);
    const confirmedRsvps = rsvps.filter(rsvp => rsvp.status === RSVPStatus.CONFIRMED);
    
    logger.info(`Sending reminders for event ${event.id} to ${confirmedRsvps.length} attendees`);
    
    // In a real implementation, we would send notifications to each attendee
    // For now, we'll just log that we would send reminders
    for (const rsvp of confirmedRsvps) {
      logger.info(`Would send reminder to user ${rsvp.userId} for event ${event.id}`);
      // In a real implementation, this would call the notification service
      // await this.notificationService.sendEventReminder(rsvp.userId, event);
    }
  }
}