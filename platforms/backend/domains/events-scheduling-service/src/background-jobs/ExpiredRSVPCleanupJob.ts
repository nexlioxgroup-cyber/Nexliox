import { RSVPService } from '../application/services/RSVPService';
import { RSVP, RSVPStatus } from '../domain/models/RSVP';
import { TicketService } from '../application/services/TicketService';
import logger from '../infrastructure/observability/logger';
import { backgroundJobDuration, backgroundJobErrors } from '../infrastructure/observability/metrics';

export class ExpiredRSVPCleanupJob {
  constructor(
    private rsvpService: RSVPService,
    private ticketService: TicketService
  ) {}

  async run(): Promise<void> {
    const start = Date.now();
    try {
      logger.info('Running expired RSVP cleanup job...');
      
      // Find RSVPs that have expired
      const now = new Date();
      const pendingRSVPs = await this.rsvpService.getRSVPsByStatus(RSVPStatus.PENDING);
      const expiredRSVPs = pendingRSVPs.filter(rsvp => rsvp.expiresAt < now);
      
      logger.info(`Found ${expiredRSVPs.length} expired RSVPs to process`);
      
      // Process each expired RSVP
      for (const rsvp of expiredRSVPs) {
        try {
          // Cancel the RSVP
          await this.rsvpService.cancelRSVP(rsvp.id);
          
          logger.info(`Cancelled expired RSVP ${rsvp.id}`);
        } catch (rsvpError) {
          logger.error(`Error cancelling RSVP ${rsvp.id}:`, rsvpError);
          // Continue processing other RSVPs even if one fails
        }
      }
      
      logger.info('Expired RSVP cleanup job completed successfully');
    } catch (error) {
      logger.error('Error in expired RSVP cleanup job:', error);
      backgroundJobErrors.labels('expired_rsvp_cleanup').inc();
      throw error;
    } finally {
      const duration = (Date.now() - start) / 1000;
      backgroundJobDuration.labels('expired_rsvp_cleanup').observe(duration);
      logger.info('Expired RSVP cleanup job finished', { duration: `${duration}s` });
    }
  }
}