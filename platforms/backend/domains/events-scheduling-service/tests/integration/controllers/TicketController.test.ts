import { FastifyInstance } from 'fastify';
import { bootstrap } from '../../../src/bootstrap/server';
import { TicketService } from '../../../src/application/services/TicketService';
import { Ticket, TicketStatus } from '../../../src/domain/models/Ticket';

// Mock the TicketService
jest.mock('../../../src/application/services/TicketServiceImpl');

// Mock database
jest.mock('pg', () => {
  const mockQuery = jest.fn();
  const mPool = {
    query: mockQuery,
    connect: jest.fn(),
    end: jest.fn()
  };
  return { Pool: jest.fn(() => mPool) };
});

describe('TicketController', () => {
  let app: any;
  let mockTicketService: jest.Mocked<TicketService>;

  beforeAll(async () => {
    // Mock environment variables
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_HOST = 'localhost';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PORT = '5432';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_NAME = 'test_db';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_USER = 'test_user';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PASSWORD = 'test_password';
    process.env.NEXLIOX_EVENTS_SCHEDULING_JWT_SECRET = 'test_secret';

    // Create a mock ticket service
    mockTicketService = {
      getTicket: jest.fn(),
      getTicketsByEvent: jest.fn(),
      getTicketsByOwner: jest.fn(),
      getTicketsByStatus: jest.fn(),
      getTicketByRef: jest.fn(),
      createTicket: jest.fn(),
      updateTicket: jest.fn(),
      deleteTicket: jest.fn(),
      payTicket: jest.fn(),
      refundTicket: jest.fn(),
      cancelTicket: jest.fn()
    } as any;

    // Mock the TicketServiceImpl to return our mock
    const { TicketServiceImpl } = require('../../../src/application/services/TicketServiceImpl');
    TicketServiceImpl.mockImplementation(() => mockTicketService);

    app = await bootstrap();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
    // Clean up environment variables
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_HOST;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PORT;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_NAME;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_USER;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PASSWORD;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_JWT_SECRET;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /events/:eventId/tickets', () => {
    it('should create a ticket and return 201', async () => {
      const ticketInput = {
        ticketRef: 'TICKET-789',
        ownerId: '999',
        price: 50.00,
        currency: 'USD'
      };

      const mockTicket: Ticket = {
        id: '123',
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: TicketStatus.PENDING,
        ownerId: '999',
        price: 50.00,
        currency: 'USD',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketService.createTicket.mockResolvedValue(mockTicket);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'POST',
        url: '/events/456/tickets',
        payload: ticketInput,
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(201);
      expect(JSON.parse(response.body)).toEqual({
        ...mockTicket,
        createdAt: mockTicket.createdAt.toISOString(),
        updatedAt: mockTicket.updatedAt.toISOString()
      });
      expect(mockTicketService.createTicket).toHaveBeenCalledWith({
        eventId: '456',
        ticketRef: 'TICKET-789',
        status: TicketStatus.PENDING,
        ownerId: '999',
        price: 50.00,
        currency: 'USD'
      });
    });

    it('should return 500 when service throws an error', async () => {
      const ticketInput = {
        ticketRef: 'TICKET-789',
        ownerId: '999',
        price: 50.00,
        currency: 'USD'
      };

      mockTicketService.createTicket.mockRejectedValue(new Error('Database error'));

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'POST',
        url: '/events/456/tickets',
        payload: ticketInput,
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(500);
      expect(JSON.parse(response.body)).toEqual({ 
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Internal Server Error'
        }
      });
    });
  });

  describe('GET /tickets/:id', () => {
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

      mockTicketService.getTicket.mockResolvedValue(mockTicket);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/tickets/123',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockTicket,
        createdAt: mockTicket.createdAt.toISOString(),
        updatedAt: mockTicket.updatedAt.toISOString()
      });
      expect(mockTicketService.getTicket).toHaveBeenCalledWith('123');
    });

    it('should return 404 when ticket not found', async () => {
      mockTicketService.getTicket.mockResolvedValue(null);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/tickets/123',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(404);
      expect(JSON.parse(response.body)).toEqual({ error: {
          code: 'NOT_FOUND',
          message: 'Ticket not found'
        } });
    });
  });

  describe('PATCH /tickets/:id', () => {
    it('should update a ticket and return it', async () => {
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

      mockTicketService.updateTicket.mockResolvedValue(mockTicket);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'PATCH',
        url: '/tickets/123',
        payload: ticketUpdate,
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockTicket,
        createdAt: mockTicket.createdAt.toISOString(),
        updatedAt: mockTicket.updatedAt.toISOString()
      });
      expect(mockTicketService.updateTicket).toHaveBeenCalledWith('123', ticketUpdate);
    });
  });

  describe('DELETE /tickets/:id', () => {
    it('should delete a ticket and return success message', async () => {
      mockTicketService.deleteTicket.mockResolvedValue(true);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'DELETE',
        url: '/tickets/123',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({ message: 'Ticket deleted successfully' });
      expect(mockTicketService.deleteTicket).toHaveBeenCalledWith('123');
    });

    it('should return 404 when ticket not found', async () => {
      mockTicketService.deleteTicket.mockResolvedValue(false);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'DELETE',
        url: '/tickets/123',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(404);
      expect(JSON.parse(response.body)).toEqual({ error: {
          code: 'NOT_FOUND',
          message: 'Ticket not found'
        } });
    });
  });

  describe('POST /tickets/:id/pay', () => {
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

      mockTicketService.payTicket.mockResolvedValue(mockTicket);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'POST',
        url: '/tickets/123/pay',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockTicket,
        createdAt: mockTicket.createdAt.toISOString(),
        updatedAt: mockTicket.updatedAt.toISOString()
      });
      expect(mockTicketService.payTicket).toHaveBeenCalledWith('123');
    });
  });

  describe('POST /tickets/:id/refund', () => {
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

      mockTicketService.refundTicket.mockResolvedValue(mockTicket);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'POST',
        url: '/tickets/123/refund',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockTicket,
        createdAt: mockTicket.createdAt.toISOString(),
        updatedAt: mockTicket.updatedAt.toISOString()
      });
      expect(mockTicketService.refundTicket).toHaveBeenCalledWith('123');
    });
  });

  describe('POST /tickets/:id/cancel', () => {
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

      mockTicketService.cancelTicket.mockResolvedValue(mockTicket);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'POST',
        url: '/tickets/123/cancel',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockTicket,
        createdAt: mockTicket.createdAt.toISOString(),
        updatedAt: mockTicket.updatedAt.toISOString()
      });
      expect(mockTicketService.cancelTicket).toHaveBeenCalledWith('123');
    });
  });

  describe('GET /events/:eventId/tickets', () => {
    it('should return tickets for an event', async () => {
      const mockTickets: Ticket[] = [
        {
          id: '123',
          eventId: '456',
          ticketRef: 'TICKET-789',
          status: TicketStatus.PAID,
          ownerId: '999',
          price: 50.00,
          currency: 'USD',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '456',
          eventId: '456',
          ticketRef: 'TICKET-999',
          status: TicketStatus.PENDING,
          ownerId: '789',
          price: 75.00,
          currency: 'USD',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockTicketService.getTicketsByEvent.mockResolvedValue(mockTickets);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/events/456/tickets',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual([
        {
          ...mockTickets[0],
          createdAt: mockTickets[0].createdAt.toISOString(),
          updatedAt: mockTickets[0].updatedAt.toISOString()
        },
        {
          ...mockTickets[1],
          createdAt: mockTickets[1].createdAt.toISOString(),
          updatedAt: mockTickets[1].updatedAt.toISOString()
        }
      ]);
      expect(mockTicketService.getTicketsByEvent).toHaveBeenCalledWith('456');
    });
  });

  describe('GET /users/:userId/tickets', () => {
    it('should return tickets for a user', async () => {
      const mockTickets: Ticket[] = [
        {
          id: '123',
          eventId: '456',
          ticketRef: 'TICKET-789',
          status: TicketStatus.PAID,
          ownerId: '999',
          price: 50.00,
          currency: 'USD',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '456',
          eventId: '789',
          ticketRef: 'TICKET-999',
          status: TicketStatus.PENDING,
          ownerId: '999',
          price: 75.00,
          currency: 'USD',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockTicketService.getTicketsByOwner.mockResolvedValue(mockTickets);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/users/999/tickets',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual([
        {
          ...mockTickets[0],
          createdAt: mockTickets[0].createdAt.toISOString(),
          updatedAt: mockTickets[0].updatedAt.toISOString()
        },
        {
          ...mockTickets[1],
          createdAt: mockTickets[1].createdAt.toISOString(),
          updatedAt: mockTickets[1].updatedAt.toISOString()
        }
      ]);
      expect(mockTicketService.getTicketsByOwner).toHaveBeenCalledWith('999');
    });
  });
});