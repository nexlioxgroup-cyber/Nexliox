import { TicketServiceImpl } from '../../../../src/application/services/TicketServiceImpl';
import { Ticket, TicketStatus } from '../../../../src/domain/models/Ticket';
import { TicketRepository } from '../../../../src/domain/repositories/TicketRepository';

describe('TicketServiceImpl', () => {
  let ticketService: TicketServiceImpl;
  let mockTicketRepository: jest.Mocked<TicketRepository>;

  beforeEach(() => {
    // Create a mock repository
    mockTicketRepository = {
      findById: jest.fn(),
      findByEventId: jest.fn(),
      findByOwnerId: jest.fn(),
      findByStatus: jest.fn(),
      findByTicketRef: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn()
    };

    ticketService = new TicketServiceImpl(mockTicketRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getTicket', () => {
    it('should return a ticket when found', async () => {
      const mockTicket: Ticket = {
        id: '123',
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: TicketStatus.PAID,
        ownerId: '999',
        price: 50.00,
        currency: 'USD',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.findById.mockResolvedValue(mockTicket);

      const result = await ticketService.getTicket('123');

      expect(result).toEqual(mockTicket);
      expect(mockTicketRepository.findById).toHaveBeenCalledWith('123');
    });

    it('should return null when ticket not found', async () => {
      mockTicketRepository.findById.mockResolvedValue(null);

      const result = await ticketService.getTicket('123');

      expect(result).toBeNull();
      expect(mockTicketRepository.findById).toHaveBeenCalledWith('123');
    });
  });

  describe('getTicketByRef', () => {
    it('should return a ticket when found by reference', async () => {
      const mockTicket: Ticket = {
        id: '123',
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: TicketStatus.PAID,
        ownerId: '999',
        price: 50.00,
        currency: 'USD',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.findByTicketRef.mockResolvedValue(mockTicket);

      const result = await ticketService.getTicketByRef('TICKET-789');

      expect(result).toEqual(mockTicket);
      expect(mockTicketRepository.findByTicketRef).toHaveBeenCalledWith('TICKET-789');
    });

    it('should return null when ticket not found by reference', async () => {
      mockTicketRepository.findByTicketRef.mockResolvedValue(null);

      const result = await ticketService.getTicketByRef('TICKET-789');

      expect(result).toBeNull();
      expect(mockTicketRepository.findByTicketRef).toHaveBeenCalledWith('TICKET-789');
    });
  });

  describe('createTicket', () => {
    it('should create and return a ticket', async () => {
      const ticketInput = {
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: TicketStatus.PENDING,
        ownerId: '999',
        price: 50.00,
        currency: 'USD'
      };

      const mockTicket: Ticket = {
        id: '123',
        ...ticketInput,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.create.mockResolvedValue(mockTicket);

      const result = await ticketService.createTicket(ticketInput);

      expect(result).toEqual(mockTicket);
      expect(mockTicketRepository.create).toHaveBeenCalledWith(ticketInput);
    });
  });

  describe('updateTicket', () => {
    it('should update and return a ticket', async () => {
      const ticketUpdate = {
        status: TicketStatus.PAID
      };

      const mockTicket: Ticket = {
        id: '123',
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: TicketStatus.PAID,
        ownerId: '999',
        price: 50.00,
        currency: 'USD',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.update.mockResolvedValue(mockTicket);

      const result = await ticketService.updateTicket('123', ticketUpdate);

      expect(result).toEqual(mockTicket);
      expect(mockTicketRepository.update).toHaveBeenCalledWith('123', ticketUpdate);
    });
  });

  describe('deleteTicket', () => {
    it('should delete a ticket and return true', async () => {
      mockTicketRepository.delete.mockResolvedValue(true);

      const result = await ticketService.deleteTicket('123');

      expect(result).toBe(true);
      expect(mockTicketRepository.delete).toHaveBeenCalledWith('123');
    });

    it('should return false when ticket not found', async () => {
      mockTicketRepository.delete.mockResolvedValue(false);

      const result = await ticketService.deleteTicket('123');

      expect(result).toBe(false);
      expect(mockTicketRepository.delete).toHaveBeenCalledWith('123');
    });
  });

  describe('payTicket', () => {
    it('should pay a ticket and return it', async () => {
      const mockTicket: Ticket = {
        id: '123',
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: TicketStatus.PAID,
        ownerId: '999',
        price: 50.00,
        currency: 'USD',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.update.mockResolvedValue(mockTicket);

      const result = await ticketService.payTicket('123');

      expect(result).toEqual(mockTicket);
      expect(mockTicketRepository.update).toHaveBeenCalledWith('123', { status: TicketStatus.PAID });
    });
  });

  describe('refundTicket', () => {
    it('should refund a ticket and return it', async () => {
      const mockTicket: Ticket = {
        id: '123',
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: TicketStatus.REFUNDED,
        ownerId: '999',
        price: 50.00,
        currency: 'USD',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.update.mockResolvedValue(mockTicket);

      const result = await ticketService.refundTicket('123');

      expect(result).toEqual(mockTicket);
      expect(mockTicketRepository.update).toHaveBeenCalledWith('123', { status: TicketStatus.REFUNDED });
    });
  });

  describe('cancelTicket', () => {
    it('should cancel a ticket and return it', async () => {
      const mockTicket: Ticket = {
        id: '123',
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: TicketStatus.CANCELLED,
        ownerId: '999',
        price: 50.00,
        currency: 'USD',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.update.mockResolvedValue(mockTicket);

      const result = await ticketService.cancelTicket('123');

      expect(result).toEqual(mockTicket);
      expect(mockTicketRepository.update).toHaveBeenCalledWith('123', { status: TicketStatus.CANCELLED });
    });
  });
});