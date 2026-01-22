import { Pool } from 'pg';
import { EventRepositoryImpl } from '../../src/infrastructure/repositories/EventRepositoryImpl';
import { Event, EventStatus, EventType } from '../../src/domain/models/Event';

describe('Database Contract Tests', () => {
  let db: Pool;
  let eventRepository: EventRepositoryImpl;

  // Skip these tests in regular test runs since they require a real database
  // These would be run in a separate test environment with a test database
  describe.skip('Event Repository Database Integration', () => {
    beforeAll(() => {
      // Connect to test database
      db = new Pool({
        host: process.env.TEST_DB_HOST || 'localhost',
        port: parseInt(process.env.TEST_DB_PORT || '5432'),
        database: process.env.TEST_DB_NAME || 'events_scheduling_test',
        user: process.env.TEST_DB_USER || 'test_user',
        password: process.env.TEST_DB_PASSWORD || 'test_password',
      });
      eventRepository = new EventRepositoryImpl(db);
    });

    afterAll(async () => {
      if (db) {
        await db.end();
      }
    });

    it('should create and retrieve an event', async () => {
      const eventInput = {
        title: 'Contract Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: 'test-host-123',
        status: EventStatus.DRAFT,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: new Date('2023-01-01T10:00:00Z'),
        endTime: new Date('2023-01-01T12:00:00Z')
      };

      // Create event
      const createdEvent = await eventRepository.create(eventInput);
      
      // Verify event was created with correct properties
      expect(createdEvent).toBeDefined();
      expect(createdEvent.id).toBeDefined();
      expect(createdEvent.title).toBe(eventInput.title);
      expect(createdEvent.description).toBe(eventInput.description);
      expect(createdEvent.isPaid).toBe(eventInput.isPaid);
      expect(createdEvent.recurrenceSpec).toBe(eventInput.recurrenceSpec);
      expect(createdEvent.hostId).toBe(eventInput.hostId);
      expect(createdEvent.status).toBe(eventInput.status);
      expect(createdEvent.eventType).toBe(eventInput.eventType);
      expect(createdEvent.location).toBe(eventInput.location);
      expect(createdEvent.startTime).toEqual(eventInput.startTime);
      expect(createdEvent.endTime).toEqual(eventInput.endTime);
      expect(createdEvent.createdAt).toBeDefined();
      expect(createdEvent.updatedAt).toBeDefined();

      // Retrieve event by ID
      const retrievedEvent = await eventRepository.findById(createdEvent.id);
      
      // Verify retrieved event matches created event
      expect(retrievedEvent).toEqual(createdEvent);
    });

    it('should update an event', async () => {
      const eventInput = {
        title: 'Original Event',
        description: 'Original Description',
        isPaid: false,
        hostId: 'test-host-123',
        status: EventStatus.DRAFT,
        eventType: EventType.PRIVATE,
        startTime: new Date('2023-01-01T10:00:00Z'),
        endTime: new Date('2023-01-01T12:00:00Z')
      };

      // Create event
      const createdEvent = await eventRepository.create(eventInput);
      
      // Update event
      const updateData = {
        title: 'Updated Event',
        status: EventStatus.PUBLISHED
      };
      
      const updatedEvent = await eventRepository.update(createdEvent.id, updateData);
      
      // Verify update
      expect(updatedEvent.title).toBe(updateData.title);
      expect(updatedEvent.status).toBe(updateData.status);
      // Other fields should remain unchanged
      expect(updatedEvent.description).toBe(eventInput.description);
      expect(updatedEvent.isPaid).toBe(eventInput.isPaid);
    });

    it('should delete an event', async () => {
      const eventInput = {
        title: 'Event to Delete',
        description: 'Description',
        isPaid: false,
        hostId: 'test-host-123',
        status: EventStatus.DRAFT,
        eventType: EventType.PUBLIC,
        startTime: new Date('2023-01-01T10:00:00Z'),
        endTime: new Date('2023-01-01T12:00:00Z')
      };

      // Create event
      const createdEvent = await eventRepository.create(eventInput);
      
      // Delete event
      const deleted = await eventRepository.delete(createdEvent.id);
      
      // Verify deletion
      expect(deleted).toBe(true);
      
      // Verify event no longer exists
      const retrievedEvent = await eventRepository.findById(createdEvent.id);
      expect(retrievedEvent).toBeNull();
    });

    it('should find events by host ID', async () => {
      const hostId = 'test-host-456';
      
      // Create multiple events for the same host
      const event1 = await eventRepository.create({
        title: 'Host Event 1',
        description: 'Description 1',
        isPaid: false,
        hostId,
        status: EventStatus.DRAFT,
        eventType: EventType.PUBLIC,
        startTime: new Date('2023-01-01T10:00:00Z'),
        endTime: new Date('2023-01-01T12:00:00Z')
      });
      
      const event2 = await eventRepository.create({
        title: 'Host Event 2',
        description: 'Description 2',
        isPaid: true,
        hostId,
        status: EventStatus.PUBLISHED,
        eventType: EventType.PRIVATE,
        startTime: new Date('2023-01-02T10:00:00Z'),
        endTime: new Date('2023-01-02T12:00:00Z')
      });
      
      // Create an event for a different host
      await eventRepository.create({
        title: 'Other Host Event',
        description: 'Description 3',
        isPaid: false,
        hostId: 'other-host-789',
        status: EventStatus.DRAFT,
        eventType: EventType.PUBLIC,
        startTime: new Date('2023-01-03T10:00:00Z'),
        endTime: new Date('2023-01-03T12:00:00Z')
      });
      
      // Find events by host ID
      const events = await eventRepository.findByHostId(hostId);
      
      // Verify results
      expect(events).toHaveLength(2);
      const eventIds = events.map(e => e.id);
      expect(eventIds).toContain(event1.id);
      expect(eventIds).toContain(event2.id);
    });
  });
});