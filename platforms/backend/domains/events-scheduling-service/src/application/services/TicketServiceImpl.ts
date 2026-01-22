import { Ticket, TicketStatus } from '../../domain/models/Ticket';
import { TicketRepository } from '../../domain/repositories/TicketRepository';
import { TicketService } from './TicketService';
import logger from '../../infrastructure/observability/logger';
import { databaseQueryDuration } from '../../infrastructure/observability/metrics';

/**
 * Ticket Service Implementation
 * 
 * This service provides business logic for managing tickets in the system.
 * It handles ticket lifecycle management, status transitions, and data validation.
 * 
 * Key responsibilities:
 * - Ticket creation, retrieval, update, and deletion
 * - Ticket status management (pending, paid, refunded, cancelled)
 * - Data validation and business rule enforcement
 * - Error handling and logging
 */
export class TicketServiceImpl implements TicketService {
  /**
   * Constructor
   * @param ticketRepository - The repository for ticket data access
   */
  constructor(private ticketRepository: TicketRepository) {}

  /**
   * Retrieves a ticket by its ID
   * 
   * @param id - The unique identifier of the ticket
   * @returns The ticket if found, null otherwise
   * 
   * @example
   * ```typescript
   * const ticket = await ticketService.getTicket('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async getTicket(id: string): Promise<Ticket | null> {
    const start = Date.now();
    try {
      logger.info('Fetching ticket by ID', { ticketId: id });
      const ticket = await this.ticketRepository.findById(id);
      logger.info('Ticket fetched successfully', { ticketId: id, found: !!ticket });
      return ticket;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'tickets').observe(duration);
    }
  }

  /**
   * Retrieves all tickets for a specific event
   * 
   * @param eventId - The unique identifier of the event
   * @returns Array of tickets for the event
   * 
   * @example
   * ```typescript
   * const tickets = await ticketService.getTicketsByEvent('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async getTicketsByEvent(eventId: string): Promise<Ticket[]> {
    const start = Date.now();
    try {
      logger.info('Fetching tickets by event ID', { eventId });
      const tickets = await this.ticketRepository.findByEventId(eventId);
      logger.info('Tickets fetched successfully', { eventId, count: tickets.length });
      return tickets;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'tickets').observe(duration);
    }
  }

  /**
   * Retrieves all tickets owned by a specific user
   * 
   * @param ownerId - The unique identifier of the owner
   * @returns Array of tickets owned by the user
   * 
   * @example
   * ```typescript
   * const tickets = await ticketService.getTicketsByOwner('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async getTicketsByOwner(ownerId: string): Promise<Ticket[]> {
    const start = Date.now();
    try {
      logger.info('Fetching tickets by owner ID', { ownerId });
      const tickets = await this.ticketRepository.findByOwnerId(ownerId);
      logger.info('Tickets fetched successfully', { ownerId, count: tickets.length });
      return tickets;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'tickets').observe(duration);
    }
  }

  /**
   * Retrieves all tickets with a specific status
   * 
   * @param status - The status to filter tickets by
   * @returns Array of tickets with the specified status
   * 
   * @example
   * ```typescript
   * const paidTickets = await ticketService.getTicketsByStatus(TicketStatus.PAID);
   * ```
   */
  async getTicketsByStatus(status: TicketStatus): Promise<Ticket[]> {
    const start = Date.now();
    try {
      logger.info('Fetching tickets by status', { status });
      const tickets = await this.ticketRepository.findByStatus(status);
      logger.info('Tickets fetched successfully', { status, count: tickets.length });
      return tickets;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'tickets').observe(duration);
    }
  }

  /**
   * Retrieves a ticket by its reference
   * 
   * @param ticketRef - The reference of the ticket
   * @returns The ticket if found, null otherwise
   * 
   * @example
   * ```typescript
   * const ticket = await ticketService.getTicketByRef('ticket-ref-123');
   * ```
   */
  async getTicketByRef(ticketRef: string): Promise<Ticket | null> {
    const start = Date.now();
    try {
      logger.info('Fetching ticket by reference', { ticketRef });
      const ticket = await this.ticketRepository.findByTicketRef(ticketRef);
      logger.info('Ticket fetched successfully', { ticketRef, found: !!ticket });
      return ticket;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'tickets').observe(duration);
    }
  }

  /**
   * Creates a new ticket
   * 
   * @param ticket - The ticket data (without ID and timestamps)
   * @returns The created ticket with ID and timestamps
   * 
   * @example
   * ```typescript
   * const newTicket = await ticketService.createTicket({
   *   eventId: '123e4567-e89b-12d3-a456-426614174000',
   *   ticketRef: 'ticket-ref-123',
   *   status: TicketStatus.PENDING,
   *   ownerId: '456e7890-e89b-12d3-a456-426614174000',
   *   price: 25.99,
   *   currency: 'USD'
   * });
   * ```
   */
  async createTicket(ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>): Promise<Ticket> {
    const start = Date.now();
    try {
      logger.info('Creating new ticket', { eventId: ticket.eventId, ownerId: ticket.ownerId });
      const createdTicket = await this.ticketRepository.create(ticket);
      logger.info('Ticket created successfully', { ticketId: createdTicket.id, eventId: ticket.eventId, ownerId: ticket.ownerId });
      return createdTicket;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('create', 'tickets').observe(duration);
    }
  }

  /**
   * Updates an existing ticket
   * 
   * @param id - The unique identifier of the ticket to update
   * @param ticket - The partial ticket data to update
   * @returns The updated ticket
   * 
   * @example
   * ```typescript
   * const updatedTicket = await ticketService.updateTicket('123e4567-e89b-12d3-a456-426614174000', {
   *   status: TicketStatus.PAID
   * });
   * ```
   */
  async updateTicket(id: string, ticket: Partial<Ticket>): Promise<Ticket> {
    const start = Date.now();
    try {
      logger.info('Updating ticket', { ticketId: id });
      const updatedTicket = await this.ticketRepository.update(id, ticket);
      logger.info('Ticket updated successfully', { ticketId: id });
      return updatedTicket;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'tickets').observe(duration);
    }
  }

  /**
   * Deletes a ticket
   * 
   * @param id - The unique identifier of the ticket to delete
   * @returns True if deleted, false if not found
   * 
   * @example
   * ```typescript
   * const result = await ticketService.deleteTicket('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async deleteTicket(id: string): Promise<boolean> {
    const start = Date.now();
    try {
      logger.info('Deleting ticket', { ticketId: id });
      const result = await this.ticketRepository.delete(id);
      logger.info('Ticket deleted successfully', { ticketId: id, result });
      return result;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('delete', 'tickets').observe(duration);
    }
  }

  /**
   * Pays a ticket, changing its status to paid
   * 
   * @param id - The unique identifier of the ticket to pay
   * @returns The paid ticket
   * 
   * @example
   * ```typescript
   * const paidTicket = await ticketService.payTicket('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async payTicket(id: string): Promise<Ticket> {
    const start = Date.now();
    try {
      logger.info('Paying ticket', { ticketId: id });
      const paidTicket = await this.ticketRepository.update(id, { status: TicketStatus.PAID });
      logger.info('Ticket paid successfully', { ticketId: id });
      return paidTicket;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'tickets').observe(duration);
    }
  }

  /**
   * Refunds a ticket, changing its status to refunded
   * 
   * @param id - The unique identifier of the ticket to refund
   * @returns The refunded ticket
   * 
   * @example
   * ```typescript
   * const refundedTicket = await ticketService.refundTicket('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async refundTicket(id: string): Promise<Ticket> {
    const start = Date.now();
    try {
      logger.info('Refunding ticket', { ticketId: id });
      const refundedTicket = await this.ticketRepository.update(id, { status: TicketStatus.REFUNDED });
      logger.info('Ticket refunded successfully', { ticketId: id });
      return refundedTicket;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'tickets').observe(duration);
    }
  }

  /**
   * Cancels a ticket, changing its status to cancelled
   * 
   * @param id - The unique identifier of the ticket to cancel
   * @returns The cancelled ticket
   * 
   * @example
   * ```typescript
   * const cancelledTicket = await ticketService.cancelTicket('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async cancelTicket(id: string): Promise<Ticket> {
    const start = Date.now();
    try {
      logger.info('Cancelling ticket', { ticketId: id });
      const cancelledTicket = await this.ticketRepository.update(id, { status: TicketStatus.CANCELLED });
      logger.info('Ticket cancelled successfully', { ticketId: id });
      return cancelledTicket;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'tickets').observe(duration);
    }
  }
}