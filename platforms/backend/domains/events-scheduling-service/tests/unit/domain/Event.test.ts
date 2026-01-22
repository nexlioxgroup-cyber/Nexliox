import { EventStatus, EventType, Event } from '../../../src/domain/models/Event';

describe('Event Domain Model', () => {
  describe('EventStatus Enum', () => {
    it('should have correct values', () => {
      expect(EventStatus.DRAFT).toBe('draft');
      expect(EventStatus.PUBLISHED).toBe('published');
      expect(EventStatus.CANCELLED).toBe('cancelled');
      expect(EventStatus.COMPLETED).toBe('completed');
    });
  });

  describe('EventType Enum', () => {
    it('should have correct values', () => {
      expect(EventType.PUBLIC).toBe('public');
      expect(EventType.PRIVATE).toBe('private');
      expect(EventType.COMMUNITY).toBe('community');
    });
  });

  describe('Event Interface', () => {
    it('should define required properties', () => {
      const event: Event = {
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
        updatedAt: new Date(),
        deletedAt: undefined
      };

      expect(event).toBeDefined();
      expect(event.id).toBe('123');
      expect(event.title).toBe('Test Event');
      expect(event.status).toBe(EventStatus.DRAFT);
      expect(event.eventType).toBe(EventType.PUBLIC);
    });

    it('should allow optional properties to be undefined', () => {
      const event: Event = {
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: false,
        hostId: '456',
        status: EventStatus.DRAFT,
        eventType: EventType.PRIVATE,
        startTime: new Date(),
        endTime: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      expect(event).toBeDefined();
      expect(event.recurrenceSpec).toBeUndefined();
      expect(event.location).toBeUndefined();
      expect(event.deletedAt).toBeUndefined();
    });
  });
});