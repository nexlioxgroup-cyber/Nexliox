import { FastifyInstance } from 'fastify';
import { bootstrap } from '../../../src/bootstrap/server';
import { RSVPService } from '../../../src/application/services/RSVPService';
import { RSVP, RSVPStatus } from '../../../src/domain/models/RSVP';

// Mock the RSVPService
jest.mock('../../../src/application/services/RSVPServiceImpl');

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

describe('RSVPController - Additional Tests', () => {
  let app: any;
  let mockRSVPService: jest.Mocked<RSVPService>;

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

    // Create a mock RSVP service
    mockRSVPService = {
      getRSVP: jest.fn(),
      getRSVPsByEvent: jest.fn(),
      getRSVPsByUser: jest.fn(),
      createRSVP: jest.fn(),
      updateRSVP: jest.fn(),
      deleteRSVP: jest.fn(),
      confirmRSVP: jest.fn(),
      cancelRSVP: jest.fn()
    } as any;

    // Mock the RSVPServiceImpl to return our mock
    const { RSVPServiceImpl } = require('../../../src/application/services/RSVPServiceImpl');
    RSVPServiceImpl.mockImplementation(() => mockRSVPService);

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

  describe('POST /events/:eventId/rsvp - Validation Error Cases', () => {
    it('should return 400 when required fields are missing', async () => {
      const rsvpInput = {
        // Missing required fields: userId, expiresAt
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/rsvp',
        payload: rsvpInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when userId is not a valid UUID', async () => {
      const rsvpInput = {
        userId: 'invalid-uuid',
        expiresAt: new Date(Date.now() + 86400000).toISOString() // 1 day from now
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/rsvp',
        payload: rsvpInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when expiresAt is not a valid date', async () => {
      const rsvpInput = {
        userId: '550e8400-e29b-41d4-a716-446655440000',
        expiresAt: 'invalid-date'
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/rsvp',
        payload: rsvpInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('PATCH /rsvps/:id - Validation Error Cases', () => {
    it('should return 400 when status is invalid', async () => {
      const rsvpUpdate = {
        status: 'invalid-status'
      };

      const response = await app.inject({
        method: 'PATCH',
        url: '/rsvps/123',
        payload: rsvpUpdate,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when userId is not a valid UUID', async () => {
      const rsvpUpdate = {
        userId: 'invalid-uuid'
      };

      const response = await app.inject({
        method: 'PATCH',
        url: '/rsvps/123',
        payload: rsvpUpdate,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('RSVP Status Transition Error Cases', () => {
    it('should return 400 when trying to confirm a cancelled RSVP', async () => {
      const mockRSVP: RSVP = {
        id: '123',
        eventId: '456',
        userId: '789',
        status: RSVPStatus.CANCELLED,
        expiresAt: new Date(Date.now() + 86400000),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRSVPService.getRSVP.mockResolvedValue(mockRSVP);
      mockRSVPService.confirmRSVP.mockRejectedValue(new Error('Cannot transition RSVP from cancelled to confirmed'));

      const response = await app.inject({
        method: 'POST',
        url: '/rsvps/123/confirm',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when trying to cancel a confirmed RSVP', async () => {
      const mockRSVP: RSVP = {
        id: '123',
        eventId: '456',
        userId: '789',
        status: RSVPStatus.CONFIRMED,
        expiresAt: new Date(Date.now() + 86400000),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRSVPService.getRSVP.mockResolvedValue(mockRSVP);
      mockRSVPService.cancelRSVP.mockRejectedValue(new Error('Cannot transition RSVP from confirmed to cancelled'));

      const response = await app.inject({
        method: 'POST',
        url: '/rsvps/123/cancel',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('Authentication Error Cases', () => {
    it('should return 401 when no authorization header is provided', async () => {
      const rsvpInput = {
        userId: '550e8400-e29b-41d4-a716-446655440000',
        expiresAt: new Date(Date.now() + 86400000).toISOString()
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/rsvp',
        payload: rsvpInput
        // No authorization header
      });

      expect(response.statusCode).toBe(401);
    });

    it('should return 401 when invalid token is provided', async () => {
      const rsvpInput = {
        userId: '550e8400-e29b-41d4-a716-446655440000',
        expiresAt: new Date(Date.now() + 86400000).toISOString()
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/rsvp',
        payload: rsvpInput,
        headers: {
          authorization: 'Bearer invalid-token'
        }
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('RSVP Not Found Error Cases', () => {
    it('should return 404 when trying to confirm non-existent RSVP', async () => {
      mockRSVPService.getRSVP.mockResolvedValue(null);

      const response = await app.inject({
        method: 'POST',
        url: '/rsvps/123/confirm',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    });

    it('should return 404 when trying to cancel non-existent RSVP', async () => {
      mockRSVPService.getRSVP.mockResolvedValue(null);

      const response = await app.inject({
        method: 'POST',
        url: '/rsvps/123/cancel',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });
});