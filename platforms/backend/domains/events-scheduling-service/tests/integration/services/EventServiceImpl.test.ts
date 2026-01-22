import { Pool, QueryResult } from 'pg';
import { EventServiceImpl } from '../../../src/application/services/EventServiceImpl';
import { EventRepositoryImpl } from '../../../src/infrastructure/repositories/EventRepositoryImpl';
import { Event, EventStatus, EventType } from '../../../src/domain/models/Event';

// Mock the pg module
jest.mock('pg', () => {
  const mockQuery = jest.fn();
  const mPool = {
    query: mockQuery,
    connect: jest.fn(),
    end: jest.fn()
  };
  return { Pool: jest.fn(() => mPool) };
});

describe('EventServiceImpl Integration', () => {
  let eventService: EventServiceImpl;
  let mockDb: any;
  let mockQuery: jest.Mock;

  beforeEach(() => {
    // Get the mock database instance
    mockDb = new Pool();
    mockQuery = mockDb.query;

    // Create repository and service instances
    const eventRepository = new EventRepositoryImpl(mockDb);
    eventService = new EventServiceImpl(eventRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getEvent', () => {
    it('should return an event when found', async () => {
      const mockEvent = {
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        is_paid: true,
        recurrence_spec: 'RRULE:FREQ=DAILY',
        host_id: '456',
        status: 'published',
        event_type: 'public',
        location: 'Test Location',
        start_time: new Date(),
        end_time: new Date(),
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null
      };

      mockQuery.mockResolvedValue({ rows: [mockEvent], rowCount: 1 });

      const result = await eventService.getEvent('123');

      expect(result).toEqual({
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.PUBLISHED,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: mockEvent.start_time,
        endTime: mockEvent.end_time,
        createdAt: mockEvent.created_at,
        updatedAt: mockEvent.updated_at,
        deletedAt: null
      });
      expect(mockQuery).toHaveBeenCalledWith(expect.stringContaining('SELECT'), ['123']);
    });

    it('should return null when event not found', async () => {
      mockQuery.mockResolvedValue({ rows: [], rowCount: 0 });

      const result = await eventService.getEvent('123');

      expect(result).toBeNull();
      expect(mockQuery).toHaveBeenCalledWith(expect.stringContaining('SELECT'), ['123']);
    });
  });

  describe('createEvent', () => {
    it('should create and return an event', async () => {
      const eventInput = {
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.DRAFT,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: new Date(),
        endTime: new Date()
      };

      const mockDbResponse = {
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        is_paid: true,
        recurrence_spec: 'RRULE:FREQ=DAILY',
        host_id: '456',
        status: 'draft',
        event_type: 'public',
        location: 'Test Location',
        start_time: eventInput.startTime,
        end_time: eventInput.endTime,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null
      };

      mockQuery.mockResolvedValue({ rows: [mockDbResponse], rowCount: 1 });

      const result = await eventService.createEvent(eventInput);

      expect(result).toEqual({
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.DRAFT,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: eventInput.startTime,
        endTime: eventInput.endTime,
        createdAt: mockDbResponse.created_at,
        updatedAt: mockDbResponse.updated_at,
        deletedAt: null
      });
      expect(mockQuery).toHaveBeenCalledWith(expect.stringContaining('INSERT'), [
        'Test Event',
        'Test Description',
        true,
        'RRULE:FREQ=DAILY',
        '456',
        'draft',
        'public',
        'Test Location',
        eventInput.startTime,
        eventInput.endTime
      ]);
    });
  });

  describe('updateEvent', () => {
    it('should update and return an event', async () => {
      const eventUpdate = {
        title: 'Updated Event',
        status: EventStatus.PUBLISHED
      };

      const mockDbResponse = {
        id: '123',
        title: 'Updated Event',
        description: 'Test Description',
        is_paid: true,
        recurrence_spec: 'RRULE:FREQ=DAILY',
        host_id: '456',
        status: 'published',
        event_type: 'public',
        location: 'Test Location',
        start_time: new Date(),
        end_time: new Date(),
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null
      };

      mockQuery.mockResolvedValue({ rows: [mockDbResponse], rowCount: 1 });

      const result = await eventService.updateEvent('123', eventUpdate);

      expect(result).toEqual({
        id: '123',
        title: 'Updated Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.PUBLISHED,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: mockDbResponse.start_time,
        endTime: mockDbResponse.end_time,
        createdAt: mockDbResponse.created_at,
        updatedAt: mockDbResponse.updated_at,
        deletedAt: null
      });
      expect(mockQuery).toHaveBeenCalledWith(expect.stringContaining('UPDATE'), [
        'Updated Event',
        'published',
        '123'
      ]);
    });
  });

  describe('publishEvent', () => {
    it('should publish an event and return it', async () => {
      const mockDbResponse = {
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        is_paid: true,
        recurrence_spec: 'RRULE:FREQ=DAILY',
        host_id: '456',
        status: 'published',
        event_type: 'public',
        location: 'Test Location',
        start_time: new Date(),
        end_time: new Date(),
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null
      };

      mockQuery.mockResolvedValue({ rows: [mockDbResponse], rowCount: 1 });

      const result = await eventService.publishEvent('123');

      expect(result).toEqual({
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.PUBLISHED,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: mockDbResponse.start_time,
        endTime: mockDbResponse.end_time,
        createdAt: mockDbResponse.created_at,
        updatedAt: mockDbResponse.updated_at,
        deletedAt: null
      });
      expect(mockQuery).toHaveBeenCalledWith(expect.stringContaining('UPDATE'), [
        'published',
        '123'
      ]);
    });
  });
});