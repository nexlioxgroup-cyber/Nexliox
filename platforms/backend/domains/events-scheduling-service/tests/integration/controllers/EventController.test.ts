import { FastifyInstance } from 'fastify';
import { bootstrap } from '../../../src/bootstrap/server';
import { EventService } from '../../../src/application/services/EventService';
import { Event, EventStatus, EventType } from '../../../src/domain/models/Event';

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

describe('EventController', () => {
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

  describe('POST /events', () => {
    it('should create an event and return 201', async () => {
      const eventInput = {
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        eventType: 'public',
        location: 'Test Location',
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 3600000).toISOString()
      };

      const mockEvent = {
        id: '123',
        ...eventInput,
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        startTime: new Date(eventInput.startTime).toISOString(),
        endTime: new Date(eventInput.endTime).toISOString()
      };

      mockEventService.createEvent.mockResolvedValue({
        ...mockEvent,
        startTime: new Date(eventInput.startTime),
        endTime: new Date(eventInput.endTime),
        createdAt: new Date(mockEvent.createdAt),
        updatedAt: new Date(mockEvent.updatedAt)
      } as any);

      const response = await app.inject({
        method: 'POST',
        url: '/events',
        payload: eventInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(201);
      expect(JSON.parse(response.body)).toEqual({
        ...mockEvent,
        startTime: new Date(eventInput.startTime).toISOString(),
        endTime: new Date(eventInput.endTime).toISOString(),
        createdAt: new Date(mockEvent.createdAt).toISOString(),
        updatedAt: new Date(mockEvent.updatedAt).toISOString()
      });
      expect(mockEventService.createEvent).toHaveBeenCalledWith({
        title: eventInput.title,
        description: eventInput.description,
        isPaid: eventInput.isPaid,
        recurrenceSpec: eventInput.recurrenceSpec,
        hostId: eventInput.hostId,
        status: 'draft',
        eventType: 'public',
        location: eventInput.location,
        startTime: new Date(eventInput.startTime),
        endTime: new Date(eventInput.endTime)
      });
    });

    it('should return 500 when service throws an error', async () => {
      const eventInput = {
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        hostId: '456',
        eventType: 'public',
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 3600000).toISOString()
      };

      mockEventService.createEvent.mockRejectedValue(new Error('Database error'));

      const response = await app.inject({
        method: 'POST',
        url: '/events',
        payload: eventInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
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

  describe('GET /events/:id', () => {
    it('should return an event when found', async () => {
      const mockEvent: Event = {
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.PUBLISHED,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: new Date(),
        endTime: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockEventService.getEvent.mockResolvedValue(mockEvent);

      const response = await app.inject({
        method: 'GET',
        url: '/events/123',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockEvent,
        startTime: mockEvent.startTime.toISOString(),
        endTime: mockEvent.endTime.toISOString(),
        createdAt: mockEvent.createdAt.toISOString(),
        updatedAt: mockEvent.updatedAt.toISOString()
      });
      expect(mockEventService.getEvent).toHaveBeenCalledWith('123');
    });

    it('should return 404 when event not found', async () => {
      mockEventService.getEvent.mockResolvedValue(null);

      const response = await app.inject({
        method: 'GET',
        url: '/events/123',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
      expect(JSON.parse(response.body)).toEqual({ 
        error: {
          code: 'NOT_FOUND',
          message: 'Event not found'
        }
      });
    });
  });

  describe('PATCH /events/:id', () => {
    it('should update an event and return it', async () => {
      const eventUpdate = {
        title: 'Updated Event',
        status: EventStatus.PUBLISHED
      };

      const mockEvent: Event = {
        id: '123',
        title: 'Updated Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.PUBLISHED,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: new Date(),
        endTime: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockEventService.updateEvent.mockResolvedValue(mockEvent);

      const response = await app.inject({
        method: 'PATCH',
        url: '/events/123',
        payload: eventUpdate,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockEvent,
        startTime: mockEvent.startTime.toISOString(),
        endTime: mockEvent.endTime.toISOString(),
        createdAt: mockEvent.createdAt.toISOString(),
        updatedAt: mockEvent.updatedAt.toISOString()
      });
      expect(mockEventService.updateEvent).toHaveBeenCalledWith('123', {
        ...eventUpdate,
        startTime: undefined,
        endTime: undefined
      });
    });
  });

  describe('DELETE /events/:id', () => {
    it('should delete an event and return success message', async () => {
      mockEventService.deleteEvent.mockResolvedValue(true);

      const response = await app.inject({
        method: 'DELETE',
        url: '/events/123',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({ message: 'Event deleted successfully' });
      expect(mockEventService.deleteEvent).toHaveBeenCalledWith('123');
    });

    it('should return 404 when event not found', async () => {
      mockEventService.deleteEvent.mockResolvedValue(false);

      const response = await app.inject({
        method: 'DELETE',
        url: '/events/123',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
      expect(JSON.parse(response.body)).toEqual({ 
        error: {
          code: 'NOT_FOUND',
          message: 'Event not found'
        }
      });
    });
  });

  describe('POST /events/:id/publish', () => {
    it('should publish an event and return it', async () => {
      const mockEvent: Event = {
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.PUBLISHED,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: new Date(),
        endTime: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockEventService.publishEvent.mockResolvedValue(mockEvent);

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/publish',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockEvent,
        startTime: mockEvent.startTime.toISOString(),
        endTime: mockEvent.endTime.toISOString(),
        createdAt: mockEvent.createdAt.toISOString(),
        updatedAt: mockEvent.updatedAt.toISOString()
      });
      expect(mockEventService.publishEvent).toHaveBeenCalledWith('123');
    });
  });

  describe('POST /events/:id/cancel', () => {
    it('should cancel an event and return it', async () => {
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

      mockEventService.cancelEvent.mockResolvedValue(mockEvent);

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/cancel',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockEvent,
        startTime: mockEvent.startTime.toISOString(),
        endTime: mockEvent.endTime.toISOString(),
        createdAt: mockEvent.createdAt.toISOString(),
        updatedAt: mockEvent.updatedAt.toISOString()
      });
      expect(mockEventService.cancelEvent).toHaveBeenCalledWith('123');
    });
  });

  describe('POST /events/:id/complete', () => {
    it('should complete an event and return it', async () => {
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

      mockEventService.completeEvent.mockResolvedValue(mockEvent);

      const response = await app.inject({
        method: 'POST',
        url: '/events/123/complete',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockEvent,
        startTime: mockEvent.startTime.toISOString(),
        endTime: mockEvent.endTime.toISOString(),
        createdAt: mockEvent.createdAt.toISOString(),
        updatedAt: mockEvent.updatedAt.toISOString()
      });
      expect(mockEventService.completeEvent).toHaveBeenCalledWith('123');
    });
  });
});