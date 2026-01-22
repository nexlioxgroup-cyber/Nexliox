import { FastifyInstance } from 'fastify';
import { bootstrap } from '../../../src/bootstrap/server';
import { EventService } from '../../../src/application/services/EventService';
import { Event, EventStatus, EventType } from '../../../src/domain/models/Event';

// Import crypto for JWT token generation
import * as crypto from 'crypto';

// Mock the EventService
jest.mock('../../../src/application/services/EventServiceImpl');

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

describe('EventController - Additional Tests', () => {
  let app: any;
  let mockEventService: jest.Mocked<EventService>;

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

    // Create a mock event service
    mockEventService = {
      getEvent: jest.fn(),
      getEventsByHost: jest.fn(),
      getEventsByStatus: jest.fn(),
      getEventsByType: jest.fn(),
      getEventsByTimeRange: jest.fn(),
      createEvent: jest.fn(),
      updateEvent: jest.fn(),
      deleteEvent: jest.fn(),
      publishEvent: jest.fn(),
      cancelEvent: jest.fn(),
      completeEvent: jest.fn()
    } as any;

    // Mock the EventServiceImpl to return our mock
    const { EventServiceImpl } = require('../../../src/application/services/EventServiceImpl');
    EventServiceImpl.mockImplementation(() => mockEventService);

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

  describe('POST /events - Validation Error Cases', () => {
    it('should return 400 when required fields are missing', async () => {
      const eventInput = {
        description: 'Test Description'
        // Missing required fields: title, isPaid, hostId, eventType, startTime, endTime
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events',
        payload: eventInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when startTime is after endTime', async () => {
      const eventInput = {
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        hostId: '456',
        eventType: 'public',
        startTime: new Date(Date.now() + 7200000).toISOString(), // 2 hours from now
        endTime: new Date(Date.now() + 3600000).toISOString()   // 1 hour from now
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events',
        payload: eventInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when eventType is invalid', async () => {
      const eventInput = {
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        hostId: '456',
        eventType: 'invalid-type',
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 3600000).toISOString()
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events',
        payload: eventInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('PATCH /events/:id - Validation Error Cases', () => {
    it('should return 400 when startTime is after endTime', async () => {
      const eventUpdate = {
        startTime: new Date(Date.now() + 7200000).toISOString(), // 2 hours from now
        endTime: new Date(Date.now() + 3600000).toISOString()   // 1 hour from now
      };

      const response = await app.inject({
        method: 'PATCH',
        url: '/events/123',
        payload: eventUpdate,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when status is invalid', async () => {
      const eventUpdate = {
        status: 'invalid-status'
      };

      const response = await app.inject({
        method: 'PATCH',
        url: '/events/123',
        payload: eventUpdate,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('Event Status Transition Error Cases', () => {
    it('should return 400 when trying to publish a cancelled event', async () => {
      const mockEvent: Event = {
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.CANCELLED,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: new Date(),
        endTime: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockEventService.getEvent.mockResolvedValue(mockEvent);
      mockEventService.publishEvent.mockRejectedValue(new Error('Cannot transition event from cancelled to published'));

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/publish',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when trying to cancel a completed event', async () => {
      const mockEvent: Event = {
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.COMPLETED,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: new Date(),
        endTime: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockEventService.getEvent.mockResolvedValue(mockEvent);
      mockEventService.cancelEvent.mockRejectedValue(new Error('Cannot transition event from completed to cancelled'));

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/cancel',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when trying to complete a draft event', async () => {
      const mockEvent: Event = {
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.DRAFT,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: new Date(),
        endTime: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockEventService.getEvent.mockResolvedValue(mockEvent);
      mockEventService.completeEvent.mockRejectedValue(new Error('Cannot transition event from draft to completed'));

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/complete',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('Authentication Error Cases', () => {
    it('should return 401 when no authorization header is provided', async () => {
      const eventInput = {
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        hostId: '456',
        eventType: 'public',
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 3600000).toISOString()
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events',
        payload: eventInput
        // No authorization header
      });

      expect(response.statusCode).toBe(401);
    });

    it('should return 401 when invalid token is provided', async () => {
      const eventInput = {
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        hostId: '456',
        eventType: 'public',
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 3600000).toISOString()
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events',
        payload: eventInput,
        headers: {
          authorization: 'Bearer invalid-token'
        }
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('Event Not Found Error Cases', () => {
    it('should return 404 when trying to publish non-existent event', async () => {
      mockEventService.getEvent.mockResolvedValue(null);

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/publish',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    });

    it('should return 404 when trying to cancel non-existent event', async () => {
      mockEventService.getEvent.mockResolvedValue(null);

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/cancel',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    });

    it('should return 404 when trying to complete non-existent event', async () => {
      mockEventService.getEvent.mockResolvedValue(null);

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/complete',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });
});