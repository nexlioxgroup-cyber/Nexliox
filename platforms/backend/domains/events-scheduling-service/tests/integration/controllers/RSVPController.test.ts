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

describe('RSVPController', () => {
  let app: any;
  let mockRSVPService: jest.Mocked<RSVPService>;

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
      getRSVPsByStatus: jest.fn(),
      getRSVPByEventAndUser: jest.fn(),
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

  describe('POST /events/:eventId/rsvp', () => {
    it('should create an RSVP and return 201', async () => {
      const rsvpInput = {
        userId: '789',
        expiresAt: new Date(Date.now() + 86400000).toISOString() // 24 hours from now
      };

      const mockRSVP: RSVP = {
        id: '123',
        eventId: '456',
        userId: '789',
        status: RSVPStatus.PENDING,
        expiresAt: new Date(rsvpInput.expiresAt),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRSVPService.createRSVP.mockResolvedValue(mockRSVP);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'POST',
        url: '/events/456/rsvp',
        payload: rsvpInput,
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(201);
      expect(JSON.parse(response.body)).toEqual({
        ...mockRSVP,
        expiresAt: mockRSVP.expiresAt.toISOString(),
        createdAt: mockRSVP.createdAt.toISOString(),
        updatedAt: mockRSVP.updatedAt.toISOString()
      });
      expect(mockRSVPService.createRSVP).toHaveBeenCalledWith({
        eventId: '456',
        userId: '789',
        status: RSVPStatus.PENDING,
        expiresAt: new Date(rsvpInput.expiresAt)
      });
    });

    it('should return 500 when service throws an error', async () => {
      const rsvpInput = {
        userId: '789',
        expiresAt: new Date(Date.now() + 86400000).toISOString()
      };

      mockRSVPService.createRSVP.mockRejectedValue(new Error('Database error'));

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'POST',
        url: '/events/456/rsvp',
        payload: rsvpInput,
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

  describe('GET /rsvps/:id', () => {
    it('should return an RSVP when found', async () => {
      const mockRSVP: RSVP = {
        id: '123',
        eventId: '456',
        userId: '789',
        status: RSVPStatus.CONFIRMED,
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRSVPService.getRSVP.mockResolvedValue(mockRSVP);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/rsvps/123',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockRSVP,
        expiresAt: mockRSVP.expiresAt.toISOString(),
        createdAt: mockRSVP.createdAt.toISOString(),
        updatedAt: mockRSVP.updatedAt.toISOString()
      });
      expect(mockRSVPService.getRSVP).toHaveBeenCalledWith('123');
    });

    it('should return 404 when RSVP not found', async () => {
      mockRSVPService.getRSVP.mockResolvedValue(null);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/rsvps/123',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(404);
      expect(JSON.parse(response.body)).toEqual({ error: {
          code: 'NOT_FOUND',
          message: 'RSVP not found'
        } });
    });
  });

  describe('PATCH /rsvps/:id', () => {
    it('should update an RSVP and return it', async () => {
      const rsvpUpdate = {
        status: RSVPStatus.CONFIRMED
      };

      const mockRSVP: RSVP = {
        id: '123',
        eventId: '456',
        userId: '789',
        status: RSVPStatus.CONFIRMED,
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRSVPService.updateRSVP.mockResolvedValue(mockRSVP);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'PATCH',
        url: '/rsvps/123',
        payload: rsvpUpdate,
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockRSVP,
        expiresAt: mockRSVP.expiresAt.toISOString(),
        createdAt: mockRSVP.createdAt.toISOString(),
        updatedAt: mockRSVP.updatedAt.toISOString()
      });
      expect(mockRSVPService.updateRSVP).toHaveBeenCalledWith('123', {
        ...rsvpUpdate,
        expiresAt: undefined
      });
    });
  });

  describe('DELETE /rsvps/:id', () => {
    it('should delete an RSVP and return success message', async () => {
      mockRSVPService.deleteRSVP.mockResolvedValue(true);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'DELETE',
        url: '/rsvps/123',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({ message: 'RSVP deleted successfully' });
      expect(mockRSVPService.deleteRSVP).toHaveBeenCalledWith('123');
    });

    it('should return 404 when RSVP not found', async () => {
      mockRSVPService.deleteRSVP.mockResolvedValue(false);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'DELETE',
        url: '/rsvps/123',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(404);
      expect(JSON.parse(response.body)).toEqual({ error: {
          code: 'NOT_FOUND',
          message: 'RSVP not found'
        } });
    });
  });

  describe('POST /rsvps/:id/confirm', () => {
    it('should confirm an RSVP and return it', async () => {
      const mockRSVP: RSVP = {
        id: '123',
        eventId: '456',
        userId: '789',
        status: RSVPStatus.CONFIRMED,
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRSVPService.confirmRSVP.mockResolvedValue(mockRSVP);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'POST',
        url: '/rsvps/123/confirm',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockRSVP,
        expiresAt: mockRSVP.expiresAt.toISOString(),
        createdAt: mockRSVP.createdAt.toISOString(),
        updatedAt: mockRSVP.updatedAt.toISOString()
      });
      expect(mockRSVPService.confirmRSVP).toHaveBeenCalledWith('123');
    });
  });

  describe('POST /rsvps/:id/cancel', () => {
    it('should cancel an RSVP and return it', async () => {
      const mockRSVP: RSVP = {
        id: '123',
        eventId: '456',
        userId: '789',
        status: RSVPStatus.CANCELLED,
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRSVPService.cancelRSVP.mockResolvedValue(mockRSVP);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'POST',
        url: '/rsvps/123/cancel',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockRSVP,
        expiresAt: mockRSVP.expiresAt.toISOString(),
        createdAt: mockRSVP.createdAt.toISOString(),
        updatedAt: mockRSVP.updatedAt.toISOString()
      });
      expect(mockRSVPService.cancelRSVP).toHaveBeenCalledWith('123');
    });
  });

  describe('GET /events/:eventId/rsvps', () => {
    it('should return RSVPs for an event', async () => {
      const mockRSVPs: RSVP[] = [
        {
          id: '123',
          eventId: '456',
          userId: '789',
          status: RSVPStatus.CONFIRMED,
          expiresAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '456',
          eventId: '456',
          userId: '999',
          status: RSVPStatus.PENDING,
          expiresAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockRSVPService.getRSVPsByEvent.mockResolvedValue(mockRSVPs);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/events/456/rsvps',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual([
        {
          ...mockRSVPs[0],
          expiresAt: mockRSVPs[0].expiresAt.toISOString(),
          createdAt: mockRSVPs[0].createdAt.toISOString(),
          updatedAt: mockRSVPs[0].updatedAt.toISOString()
        },
        {
          ...mockRSVPs[1],
          expiresAt: mockRSVPs[1].expiresAt.toISOString(),
          createdAt: mockRSVPs[1].createdAt.toISOString(),
          updatedAt: mockRSVPs[1].updatedAt.toISOString()
        }
      ]);
      expect(mockRSVPService.getRSVPsByEvent).toHaveBeenCalledWith('456');
    });
  });

  describe('GET /users/:userId/rsvps', () => {
    it('should return RSVPs for a user', async () => {
      const mockRSVPs: RSVP[] = [
        {
          id: '123',
          eventId: '456',
          userId: '789',
          status: RSVPStatus.CONFIRMED,
          expiresAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '456',
          eventId: '789',
          userId: '789',
          status: RSVPStatus.PENDING,
          expiresAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockRSVPService.getRSVPsByUser.mockResolvedValue(mockRSVPs);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/users/789/rsvps',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual([
        {
          ...mockRSVPs[0],
          expiresAt: mockRSVPs[0].expiresAt.toISOString(),
          createdAt: mockRSVPs[0].createdAt.toISOString(),
          updatedAt: mockRSVPs[0].updatedAt.toISOString()
        },
        {
          ...mockRSVPs[1],
          expiresAt: mockRSVPs[1].expiresAt.toISOString(),
          createdAt: mockRSVPs[1].createdAt.toISOString(),
          updatedAt: mockRSVPs[1].updatedAt.toISOString()
        }
      ]);
      expect(mockRSVPService.getRSVPsByUser).toHaveBeenCalledWith('789');
    });
  });
});