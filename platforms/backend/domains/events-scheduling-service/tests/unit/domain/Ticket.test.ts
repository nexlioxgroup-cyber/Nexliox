import { TicketStatus, Ticket } from '../../../src/domain/models/Ticket';

describe('Ticket Domain Model', () => {
  describe('TicketStatus Enum', () => {
    it('should have correct values', () => {
      expect(TicketStatus.PENDING).toBe('pending');
      expect(TicketStatus.PAID).toBe('paid');
      expect(TicketStatus.REFUNDED).toBe('refunded');
      expect(TicketStatus.CANCELLED).toBe('cancelled');
    });
  });

  describe('Ticket Interface', () => {
    it('should define required properties', () => {
      const ticket: Ticket = {
        id: '123',
        eventId: '456',
        ticketRef: 'ticket-ref-123',
        status: TicketStatus.PENDING,
        ownerId: '789',
        price: 25.99,
        currency: 'USD',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      expect(ticket).toBeDefined();
      expect(ticket.id).toBe('123');
      expect(ticket.eventId).toBe('456');
      expect(ticket.ticketRef).toBe('ticket-ref-123');
      expect(ticket.status).toBe(TicketStatus.PENDING);
      expect(ticket.ownerId).toBe('789');
      expect(ticket.price).toBe(25.99);
      expect(ticket.currency).toBe('USD');
    });
  });
});