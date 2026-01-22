import { Pool, QueryResult } from 'pg';
import { TicketRepositoryImpl } from '../../../../src/infrastructure/repositories/TicketRepositoryImpl';
import { Ticket, TicketStatus } from '../../../../src/domain/models/Ticket';

// Mock the pg module
jest.mock('pg', () => {
  const mPool = {
    query: jest.fn(),
  };
  return { Pool: jest.fn(() => mPool) };
});

describe('TicketRepositoryImpl', () => {
  let ticketRepository: TicketRepositoryImpl;
  let mockDb: any;

  beforeEach(() => {
    mockDb = new Pool();
    ticketRepository = new TicketRepositoryImpl(mockDb);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should return a ticket when found', async () => {
      const mockTicket = {
        id: '123',
        event_id: '456',
        ticket_ref: 'TICKET-789',
        status: 'paid',
        owner_id: '999',
        price: 50.00,
        currency: 'USD',
        created_at: new Date(),
        updated_at: new Date()
      };

      const mockResult: QueryResult = {
        rows: [mockTicket],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ticketRepository.findById('123');

      expect(result).toEqual({
        id: '123',
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: 'paid',
        ownerId: '999',
        price: 50.00,
        currency: 'USD',
        createdAt: mockTicket.created_at,
        updatedAt: mockTicket.updated_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, event_id, ticket_ref'),
        ['123']
      );
    });

    it('should return null when ticket not found', async () => {
      const mockResult: QueryResult = {
        rows: [],
        rowCount: 0,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ticketRepository.findById('123');

      expect(result).toBeNull();
    });
  });

  describe('findByTicketRef', () => {
    it('should return a ticket when found by ticket ref', async () => {
      const mockTicket = {
        id: '123',
        event_id: '456',
        ticket_ref: 'TICKET-789',
        status: 'paid',
        owner_id: '999',
        price: 50.00,
        currency: 'USD',
        created_at: new Date(),
        updated_at: new Date()
      };

      const mockResult: QueryResult = {
        rows: [mockTicket],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ticketRepository.findByTicketRef('TICKET-789');

      expect(result).toEqual({
        id: '123',
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: 'paid',
        ownerId: '999',
        price: 50.00,
        currency: 'USD',
        createdAt: mockTicket.created_at,
        updatedAt: mockTicket.updated_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, event_id, ticket_ref'),
        ['TICKET-789']
      );
    });

    it('should return null when ticket not found by ticket ref', async () => {
      const mockResult: QueryResult = {
        rows: [],
        rowCount: 0,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ticketRepository.findByTicketRef('TICKET-789');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return a ticket', async () => {
      const ticketInput = {
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: TicketStatus.PAID,
        ownerId: '999',
        price: 50.00,
        currency: 'USD'
      };

      const mockTicket = {
        id: '123',
        event_id: '456',
        ticket_ref: 'TICKET-789',
        status: 'paid',
        owner_id: '999',
        price: 50.00,
        currency: 'USD',
        created_at: new Date(),
        updated_at: new Date()
      };

      const mockResult: QueryResult = {
        rows: [mockTicket],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ticketRepository.create(ticketInput);

      expect(result).toEqual({
        id: '123',
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: 'paid',
        ownerId: '999',
        price: 50.00,
        currency: 'USD',
        createdAt: mockTicket.created_at,
        updatedAt: mockTicket.updated_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO tickets'),
        [
          '456',
          'TICKET-789',
          'paid',
          '999',
          50.00,
          'USD'
        ]
      );
    });
  });

  describe('update', () => {
    it('should update and return a ticket', async () => {
      const ticketUpdate = {
        status: TicketStatus.REFUNDED
      };

      const mockTicket = {
        id: '123',
        event_id: '456',
        ticket_ref: 'TICKET-789',
        status: 'refunded',
        owner_id: '999',
        price: 50.00,
        currency: 'USD',
        created_at: new Date(),
        updated_at: new Date()
      };

      const mockResult: QueryResult = {
        rows: [mockTicket],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ticketRepository.update('123', ticketUpdate);

      expect(result).toEqual({
        id: '123',
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: 'refunded',
        ownerId: '999',
        price: 50.00,
        currency: 'USD',
        createdAt: mockTicket.created_at,
        updatedAt: mockTicket.updated_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE tickets'),
        ['refunded', '123']
      );
    });

    it('should throw an error when no fields to update', async () => {
      await expect(ticketRepository.update('123', {}))
        .rejects
        .toThrow('No fields to update');
    });
  });

  describe('delete', () => {
    it('should delete a ticket and return true', async () => {
      const mockResult: QueryResult = {
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ticketRepository.delete('123');

      expect(result).toBe(true);
      expect(mockDb.query).toHaveBeenCalledWith(
        'DELETE FROM tickets WHERE id = $1',
        ['123']
      );
    });

    it('should return false when ticket not found', async () => {
      const mockResult: QueryResult = {
        rowCount: 0,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await ticketRepository.delete('123');

      expect(result).toBe(false);
    });
  });
});