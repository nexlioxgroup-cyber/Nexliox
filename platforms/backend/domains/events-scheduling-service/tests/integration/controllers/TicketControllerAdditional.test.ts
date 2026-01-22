import { FastifyInstance } from 'fastify';
import { bootstrap } from '../../../src/bootstrap/server';
import { TicketService } from '../../../src/application/services/TicketService';
import { Ticket, TicketStatus } from '../../../src/domain/models/Ticket';

// Import crypto for JWT token generation
import * as crypto from 'crypto';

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

describe('TicketController - Additional Tests', () => {
  let app: any;
  let mockTicketService: jest.Mocked<TicketService>;

  // Helper function to generate JWT token for testing
  const generateTestToken = () => {
    // Use the app's JWT plugin to generate a valid token
    return app.jwt.sign({
      sub: 'test-user-123',
      roles: ['user']
    });
  };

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
      getTicketsByUser: jest.fn(),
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

  describe('POST /events/:eventId/tickets - Validation Error Cases', () => {
    it('should return 400 when required fields are missing', async () => {
      const ticketInput = {
        // Missing required fields: ticketRef, ownerId, price, currency
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/tickets',
        payload: ticketInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when ticketRef is empty', async () => {
      const ticketInput = {
        ticketRef: '',
        ownerId: '550e8400-e29b-41d4-a716-446655440000',
        price: 25.99,
        currency: 'USD'
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/tickets',
        payload: ticketInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when price is negative', async () => {
      const ticketInput = {
        ticketRef: 'ticket-ref-123',
        ownerId: '550e8400-e29b-41d4-a716-446655440000',
        price: -10.00,
        currency: 'USD'
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/tickets',
        payload: ticketInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when currency is not 3 characters', async () => {
      const ticketInput = {
        ticketRef: 'ticket-ref-123',
        ownerId: '550e8400-e29b-41d4-a716-446655440000',
        price: 25.99,
        currency: 'US'
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/tickets',
        payload: ticketInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('PATCH /tickets/:id - Validation Error Cases', () => {
    it('should return 400 when status is invalid', async () => {
      const ticketUpdate = {
        status: 'invalid-status'
      };

      const response = await app.inject({
        method: 'PATCH',
        url: '/tickets/123',
        payload: ticketUpdate,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when ownerId is not a valid UUID', async () => {
      const ticketUpdate = {
        ownerId: 'invalid-uuid'
      };

      const response = await app.inject({
        method: 'PATCH',
        url: '/tickets/123',
        payload: ticketUpdate,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when price is negative', async () => {
      const ticketUpdate = {
        price: -10.00
      };

      const response = await app.inject({
        method: 'PATCH',
        url: '/tickets/123',
        payload: ticketUpdate,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('Ticket Status Transition Error Cases', () => {
    it('should return 400 when trying to pay a refunded ticket', async () => {
      const mockTicket: Ticket = {
        id: '123',
        eventId: '456',
        ticketRef: 'ticket-ref-123',
        status: TicketStatus.REFUNDED,
        ownerId: '789',
        price: 25.99,
        currency: 'USD',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketService.getTicket.mockResolvedValue(mockTicket);
      mockTicketService.payTicket.mockRejectedValue(new Error('Cannot transition ticket from refunded to paid'));

      const response = await app.inject({
        method: 'POST',
        url: '/tickets/123/pay',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when trying to refund a cancelled ticket', async () => {
      const mockTicket: Ticket = {
        id: '123',
        eventId: '456',
        ticketRef: 'ticket-ref-123',
        status: TicketStatus.CANCELLED,
        ownerId: '789',
        price: 25.99,
        currency: 'USD',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketService.getTicket.mockResolvedValue(mockTicket);
      mockTicketService.refundTicket.mockRejectedValue(new Error('Cannot transition ticket from cancelled to refunded'));

      const response = await app.inject({
        method: 'POST',
        url: '/tickets/123/refund',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when trying to cancel a paid ticket', async () => {
      const mockTicket: Ticket = {
        id: '123',
        eventId: '456',
        ticketRef: 'ticket-ref-123',
        status: TicketStatus.PAID,
        ownerId: '789',
        price: 25.99,
        currency: 'USD',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketService.getTicket.mockResolvedValue(mockTicket);
      mockTicketService.cancelTicket.mockRejectedValue(new Error('Cannot transition ticket from paid to cancelled'));

      const response = await app.inject({
        method: 'POST',
        url: '/tickets/123/cancel',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('Authentication Error Cases', () => {
    it('should return 401 when no authorization header is provided', async () => {
      const ticketInput = {
        ticketRef: 'ticket-ref-123',
        ownerId: '550e8400-e29b-41d4-a716-446655440000',
        price: 25.99,
        currency: 'USD'
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/tickets',
        payload: ticketInput
        // No authorization header
      });

      expect(response.statusCode).toBe(401);
    });

    it('should return 401 when invalid token is provided', async () => {
      const ticketInput = {
        ticketRef: 'ticket-ref-123',
        ownerId: '550e8400-e29b-41d4-a716-446655440000',
        price: 25.99,
        currency: 'USD'
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/tickets',
        payload: ticketInput,
        headers: {
          authorization: 'Bearer invalid-token'
        }
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('Ticket Not Found Error Cases', () => {
    it('should return 404 when trying to pay non-existent ticket', async () => {
      mockTicketService.getTicket.mockResolvedValue(null);

      const response = await app.inject({
        method: 'POST',
        url: '/tickets/123/pay',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    });

    it('should return 404 when trying to refund non-existent ticket', async () => {
      mockTicketService.getTicket.mockResolvedValue(null);

      const response = await app.inject({
        method: 'POST',
        url: '/tickets/123/refund',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    });

    it('should return 404 when trying to cancel non-existent ticket', async () => {
      mockTicketService.getTicket.mockResolvedValue(null);

      const response = await app.inject({
        method: 'POST',
        url: '/tickets/123/cancel',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });
});