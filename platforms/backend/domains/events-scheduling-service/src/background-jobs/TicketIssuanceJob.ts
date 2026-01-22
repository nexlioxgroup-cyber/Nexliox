import { TicketService } from '../application/services/TicketService';
import { Ticket, TicketStatus } from '../domain/models/Ticket';
import logger from '../infrastructure/observability/logger';
import { backgroundJobDuration, backgroundJobErrors } from '../infrastructure/observability/metrics';

export class TicketIssuanceJob {
  constructor(private ticketService: TicketService) {}

  async run(): Promise<void> {
    const start = Date.now();
    try {
      logger.info('Running ticket issuance job...');
      
      // Find paid tickets that need to be issued
      const pendingTickets = await this.ticketService.getTicketsByStatus(TicketStatus.PAID);
      
      logger.info(`Found ${pendingTickets.length} tickets to process`);
      
      // Process each ticket
      for (const ticket of pendingTickets) {
        try {
          // Generate ticket artifact
          const ticketArtifact = await this.generateTicketArtifact(ticket);
          
          // Update ticket with artifact reference
          await this.ticketService.updateTicket(ticket.id, {
            ticketRef: ticketArtifact.ref
          });
          
          logger.info(`Ticket ${ticket.id} artifact generated and updated`);
        } catch (ticketError) {
          logger.error(`Error processing ticket ${ticket.id}:`, ticketError);
          // Continue processing other tickets even if one fails
        }
      }
      
      logger.info('Ticket issuance job completed successfully');
    } catch (error) {
      logger.error('Error in ticket issuance job:', error);
      backgroundJobErrors.labels('ticket_issuance').inc();
      throw error;
    } finally {
      const duration = (Date.now() - start) / 1000;
      backgroundJobDuration.labels('ticket_issuance').observe(duration);
      logger.info('Ticket issuance job finished', { duration: `${duration}s` });
    }
  }
  
  // Method for generating ticket artifacts
  private async generateTicketArtifact(ticket: Ticket): Promise<{ ref: string; url: string }> {
    // Generate a more realistic ticket reference
    const timestamp = Date.now();
    const ref = `ticket-${ticket.id}-${timestamp}`;
    
    // In a real implementation, this would generate an actual QR code or PDF
    // For demonstration purposes, we'll create a more structured URL
    const url = `https://tickets.nexliox.com/ticket/${ticket.id}?ref=${ref}&issued=${timestamp}`;
    
    // Log the ticket generation for audit purposes
    logger.info(`Generated ticket artifact for ticket ${ticket.id}`, { ref, url });
    
    return { ref, url };
  }
}