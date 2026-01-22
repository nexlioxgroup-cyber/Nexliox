import { Pool, QueryResult } from 'pg';
import { EventRepositoryImpl } from '../../../../src/infrastructure/repositories/EventRepositoryImpl';
import { Event, EventStatus, EventType } from '../../../../src/domain/models/Event';

// Mock the pg module
jest.mock('pg', () => {
  const mPool = {
    query: jest.fn(),
  };
  return { Pool: jest.fn(() => mPool) };
});

describe('EventRepositoryImpl', () => {
  let eventRepository: EventRepositoryImpl;
  let mockDb: any;

  beforeEach(() => {
    mockDb = new Pool();
    eventRepository = new EventRepositoryImpl(mockDb);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findById', () => {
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

      const mockResult: QueryResult = {
        rows: [mockEvent],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await eventRepository.findById('123');

      expect(result).toEqual({
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: 'published',
        eventType: 'public',
        location: 'Test Location',
        startTime: mockEvent.start_time,
        endTime: mockEvent.end_time,
        createdAt: mockEvent.created_at,
        updatedAt: mockEvent.updated_at,
        deletedAt: null
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, title, description'),
        ['123']
      );
    });

    it('should return null when event not found', async () => {
      const mockResult: QueryResult = {
        rows: [],
        rowCount: 0,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await eventRepository.findById('123');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return an event', async () => {
      const eventInput = {
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.PUBLISHED,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: new Date(),
        endTime: new Date()
      };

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
        start_time: eventInput.startTime,
        end_time: eventInput.endTime,
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null
      };

      const mockResult: QueryResult = {
        rows: [mockEvent],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await eventRepository.create(eventInput);

      expect(result).toEqual({
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: 'published',
        eventType: 'public',
        location: 'Test Location',
        startTime: eventInput.startTime,
        endTime: eventInput.endTime,
        createdAt: mockEvent.created_at,
        updatedAt: mockEvent.updated_at,
        deletedAt: null
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO events'),
        [
          'Test Event',
          'Test Description',
          true,
          'RRULE:FREQ=DAILY',
          '456',
          'published',
          'public',
          'Test Location',
          eventInput.startTime,
          eventInput.endTime
        ]
      );
    });
  });

  describe('update', () => {
    it('should update and return an event', async () => {
      const eventUpdate = {
        title: 'Updated Event',
        status: EventStatus.CANCELLED
      };

      const mockEvent = {
        id: '123',
        title: 'Updated Event',
        description: 'Test Description',
        is_paid: true,
        recurrence_spec: 'RRULE:FREQ=DAILY',
        host_id: '456',
        status: 'cancelled',
        event_type: 'public',
        location: 'Test Location',
        start_time: new Date(),
        end_time: new Date(),
        created_at: new Date(),
        updated_at: new Date(),
        deleted_at: null
      };

      const mockResult: QueryResult = {
        rows: [mockEvent],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await eventRepository.update('123', eventUpdate);

      expect(result).toEqual({
        id: '123',
        title: 'Updated Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: 'cancelled',
        eventType: 'public',
        location: 'Test Location',
        startTime: mockEvent.start_time,
        endTime: mockEvent.end_time,
        createdAt: mockEvent.created_at,
        updatedAt: mockEvent.updated_at,
        deletedAt: null
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE events'),
        ['Updated Event', 'cancelled', '123']
      );
    });

    it('should throw an error when no fields to update', async () => {
      await expect(eventRepository.update('123', {}))
        .rejects
        .toThrow('No fields to update');
    });
  });

  describe('delete', () => {
    it('should delete an event and return true', async () => {
      const mockResult: QueryResult = {
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await eventRepository.delete('123');

      expect(result).toBe(true);
      expect(mockDb.query).toHaveBeenCalledWith(
        'DELETE FROM events WHERE id = $1',
        ['123']
      );
    });

    it('should return false when event not found', async () => {
      const mockResult: QueryResult = {
        rowCount: 0,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await eventRepository.delete('123');

      expect(result).toBe(false);
    });
  });

  describe('findByStatus', () => {
    it('should return events with the specified status', async () => {
      const mockEvents = [
        {
          id: '123',
          title: 'Test Event 1',
          description: 'Test Description 1',
          is_paid: true,
          recurrence_spec: 'RRULE:FREQ=DAILY',
          host_id: '456',
          status: 'published',
          event_type: 'public',
          location: 'Test Location 1',
          start_time: new Date(),
          end_time: new Date(),
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null
        },
        {
          id: '456',
          title: 'Test Event 2',
          description: 'Test Description 2',
          is_paid: false,
          recurrence_spec: null,
          host_id: '789',
          status: 'published',
          event_type: 'private',
          location: 'Test Location 2',
          start_time: new Date(),
          end_time: new Date(),
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null
        }
      ];

      const mockResult: QueryResult = {
        rows: mockEvents,
        rowCount: 2,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await eventRepository.findByStatus(EventStatus.PUBLISHED);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: '123',
        title: 'Test Event 1',
        description: 'Test Description 1',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: 'published',
        eventType: 'public',
        location: 'Test Location 1',
        startTime: mockEvents[0].start_time,
        endTime: mockEvents[0].end_time,
        createdAt: mockEvents[0].created_at,
        updatedAt: mockEvents[0].updated_at,
        deletedAt: null
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, title, description'),
        [EventStatus.PUBLISHED]
      );
    });
  });

  describe('findByEventType', () => {
    it('should return events with the specified event type', async () => {
      const mockEvents = [
        {
          id: '123',
          title: 'Test Event 1',
          description: 'Test Description 1',
          is_paid: true,
          recurrence_spec: 'RRULE:FREQ=DAILY',
          host_id: '456',
          status: 'published',
          event_type: 'public',
          location: 'Test Location 1',
          start_time: new Date(),
          end_time: new Date(),
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null
        }
      ];

      const mockResult: QueryResult = {
        rows: mockEvents,
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await eventRepository.findByEventType(EventType.PUBLIC);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: '123',
        title: 'Test Event 1',
        description: 'Test Description 1',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: 'published',
        eventType: 'public',
        location: 'Test Location 1',
        startTime: mockEvents[0].start_time,
        endTime: mockEvents[0].end_time,
        createdAt: mockEvents[0].created_at,
        updatedAt: mockEvents[0].updated_at,
        deletedAt: null
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, title, description'),
        [EventType.PUBLIC]
      );
    });
  });

  describe('findByTimeRange', () => {
    it('should return events within the specified time range', async () => {
      const startTime = new Date('2025-12-01T00:00:00Z');
      const endTime = new Date('2025-12-31T23:59:59Z');
      const mockEvents = [
        {
          id: '123',
          title: 'Test Event 1',
          description: 'Test Description 1',
          is_paid: true,
          recurrence_spec: 'RRULE:FREQ=DAILY',
          host_id: '456',
          status: 'published',
          event_type: 'public',
          location: 'Test Location 1',
          start_time: new Date('2025-12-15T10:00:00Z'),
          end_time: new Date('2025-12-15T11:00:00Z'),
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null
        }
      ];

      const mockResult: QueryResult = {
        rows: mockEvents,
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await eventRepository.findByTimeRange(startTime, endTime);

      expect(result).toHaveLength(1);
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, title, description'),
        [startTime, endTime]
      );
    });
  });

  describe('softDelete', () => {
    it('should soft delete an event and return it', async () => {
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
        deleted_at: new Date()
      };

      const mockResult: QueryResult = {
        rows: [mockEvent],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await eventRepository.softDelete('123');

      expect(result).toEqual({
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: 'published',
        eventType: 'public',
        location: 'Test Location',
        startTime: mockEvent.start_time,
        endTime: mockEvent.end_time,
        createdAt: mockEvent.created_at,
        updatedAt: mockEvent.updated_at,
        deletedAt: mockEvent.deleted_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE events'),
        ['123']
      );
    });

    it('should throw an error when event not found for soft delete', async () => {
      const mockResult: QueryResult = {
        rows: [],
        rowCount: 0,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      await expect(eventRepository.softDelete('123'))
        .rejects
        .toThrow('Event not found');
    });
  });

  describe('findByHostId', () => {
    it('should return events for the specified host', async () => {
      const mockEvents = [
        {
          id: '123',
          title: 'Test Event 1',
          description: 'Test Description 1',
          is_paid: true,
          recurrence_spec: 'RRULE:FREQ=DAILY',
          host_id: '456',
          status: 'published',
          event_type: 'public',
          location: 'Test Location 1',
          start_time: new Date(),
          end_time: new Date(),
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null
        }
      ];

      const mockResult: QueryResult = {
        rows: mockEvents,
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await eventRepository.findByHostId('456');

      expect(result).toHaveLength(1);
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, title, description'),
        ['456']
      );
    });
  });
});