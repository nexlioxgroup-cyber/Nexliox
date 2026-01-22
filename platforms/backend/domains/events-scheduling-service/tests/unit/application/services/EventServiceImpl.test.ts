import { EventServiceImpl } from '../../../../src/application/services/EventServiceImpl';
import { Event, EventStatus, EventType } from '../../../../src/domain/models/Event';
import { EventRepository } from '../../../../src/domain/repositories/EventRepository';

describe('EventServiceImpl', () => {
  let eventService: EventServiceImpl;
  let mockEventRepository: jest.Mocked<EventRepository>;

  beforeEach(() => {
    // Create a mock repository
    mockEventRepository = {
      findById: jest.fn(),
      findByHostId: jest.fn(),
      findByStatus: jest.fn(),
      findByEventType: jest.fn(),
      findByTimeRange: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      softDelete: jest.fn()
    };

    eventService = new EventServiceImpl(mockEventRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getEvent', () => {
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
        endTime: new Date(Date.now() + 3600000), // 1 hour in the future
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockEventRepository.findById.mockResolvedValue(mockEvent);

      const result = await eventService.getEvent('123');

      expect(result).toEqual(mockEvent);
      expect(mockEventRepository.findById).toHaveBeenCalledWith('123');
    });

    it('should return null when event not found', async () => {
      mockEventRepository.findById.mockResolvedValue(null);

      const result = await eventService.getEvent('123');

      expect(result).toBeNull();
      expect(mockEventRepository.findById).toHaveBeenCalledWith('123');
    });
  });

  describe('getEventsByHost', () => {
    it('should return events for a host', async () => {
      const mockEvents: Event[] = [
        {
          id: '123',
          title: 'Test Event 1',
          description: 'Test Description 1',
          isPaid: true,
          recurrenceSpec: 'RRULE:FREQ=DAILY',
          hostId: '456',
          status: EventStatus.PUBLISHED,
          eventType: EventType.PUBLIC,
          location: 'Test Location 1',
          startTime: new Date(),
          endTime: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '456',
          title: 'Test Event 2',
          description: 'Test Description 2',
          isPaid: false,
          hostId: '456',
          status: EventStatus.DRAFT,
          eventType: EventType.PRIVATE,
          location: 'Test Location 2',
          startTime: new Date(),
          endTime: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockEventRepository.findByHostId.mockResolvedValue(mockEvents);

      const result = await eventService.getEventsByHost('456');

      expect(result).toEqual(mockEvents);
      expect(mockEventRepository.findByHostId).toHaveBeenCalledWith('456');
    });
  });

  describe('createEvent', () => {
    it('should create and return an event', async () => {
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() + 3600000); // 1 hour after start time
      
      const eventInput = {
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.DRAFT,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime,
        endTime
      };

      const mockEvent: Event = {
        id: '123',
        ...eventInput,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockEventRepository.create.mockResolvedValue(mockEvent);

      const result = await eventService.createEvent(eventInput);

      expect(result).toEqual(mockEvent);
      expect(mockEventRepository.create).toHaveBeenCalledWith(eventInput);
    });
  });

  describe('updateEvent', () => {
    it('should update and return an event', async () => {
      const eventUpdate = {
        title: 'Updated Event',
        status: EventStatus.PUBLISHED
      };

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
        endTime: new Date(Date.now() + 3600000), // 1 hour in the future
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const updatedEvent: Event = {
        ...mockEvent,
        title: 'Updated Event',
        status: EventStatus.PUBLISHED
      };

      // Mock findById to return the initial event
      mockEventRepository.findById.mockResolvedValue(mockEvent);
      // Mock update to return the updated event
      mockEventRepository.update.mockResolvedValue(updatedEvent);

      const result = await eventService.updateEvent('123', eventUpdate);

      expect(result).toEqual(updatedEvent);
      expect(mockEventRepository.findById).toHaveBeenCalledWith('123');
      expect(mockEventRepository.update).toHaveBeenCalledWith('123', eventUpdate);
    });
  });

  describe('deleteEvent', () => {
    it('should delete an event and return true', async () => {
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
        endTime: new Date(Date.now() + 3600000), // 1 hour in the future
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Mock findById to return the event
      mockEventRepository.findById.mockResolvedValue(mockEvent);
      // Mock delete to return true
      mockEventRepository.delete.mockResolvedValue(true);

      const result = await eventService.deleteEvent('123');

      expect(result).toBe(true);
      expect(mockEventRepository.findById).toHaveBeenCalledWith('123');
      expect(mockEventRepository.delete).toHaveBeenCalledWith('123');
    });

    it('should return false when event not found', async () => {
      // Mock findById to return null (event not found)
      mockEventRepository.findById.mockResolvedValue(null);

      await expect(eventService.deleteEvent('123'))
        .rejects
        .toThrow('Event with ID 123 not found');
    });
  });

  describe('publishEvent', () => {
    it('should publish an event and return it', async () => {
      const mockEvent: Event = {
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.DRAFT, // Start with DRAFT status
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: new Date(),
        endTime: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const publishedEvent: Event = {
        ...mockEvent,
        status: EventStatus.PUBLISHED
      };

      // Mock findById to return the initial event
      mockEventRepository.findById.mockResolvedValue(mockEvent);
      // Mock update to return the published event
      mockEventRepository.update.mockResolvedValue(publishedEvent);

      const result = await eventService.publishEvent('123');

      expect(result).toEqual(publishedEvent);
      expect(mockEventRepository.findById).toHaveBeenCalledWith('123');
      expect(mockEventRepository.update).toHaveBeenCalledWith('123', { status: EventStatus.PUBLISHED });
    });
  });

  describe('cancelEvent', () => {
    it('should cancel an event and return it', async () => {
      const mockEvent: Event = {
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.PUBLISHED, // Start with PUBLISHED status
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: new Date(),
        endTime: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const cancelledEvent: Event = {
        ...mockEvent,
        status: EventStatus.CANCELLED
      };

      // Mock findById to return the initial event
      mockEventRepository.findById.mockResolvedValue(mockEvent);
      // Mock update to return the cancelled event
      mockEventRepository.update.mockResolvedValue(cancelledEvent);

      const result = await eventService.cancelEvent('123');

      expect(result).toEqual(cancelledEvent);
      expect(mockEventRepository.findById).toHaveBeenCalledWith('123');
      expect(mockEventRepository.update).toHaveBeenCalledWith('123', { status: EventStatus.CANCELLED });
    });
  });

  describe('completeEvent', () => {
    it('should complete an event and return it', async () => {
      const mockEvent: Event = {
        id: '123',
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: '456',
        status: EventStatus.PUBLISHED, // Start with PUBLISHED status
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: new Date(),
        endTime: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const completedEvent: Event = {
        ...mockEvent,
        status: EventStatus.COMPLETED
      };

      // Mock findById to return the initial event
      mockEventRepository.findById.mockResolvedValue(mockEvent);
      // Mock update to return the completed event
      mockEventRepository.update.mockResolvedValue(completedEvent);

      const result = await eventService.completeEvent('123');

      expect(result).toEqual(completedEvent);
      expect(mockEventRepository.findById).toHaveBeenCalledWith('123');
      expect(mockEventRepository.update).toHaveBeenCalledWith('123', { status: EventStatus.COMPLETED });
    });
  });

  describe('error handling', () => {
    it('should throw EventNotFoundError when event not found for update', async () => {
      mockEventRepository.findById.mockResolvedValue(null);

      await expect(eventService.updateEvent('123', { title: 'Updated Event' }))
        .rejects
        .toThrow('Event with ID 123 not found');
    });

    it('should throw EventNotFoundError when event not found for deletion', async () => {
      mockEventRepository.findById.mockResolvedValue(null);

      await expect(eventService.deleteEvent('123'))
        .rejects
        .toThrow('Event with ID 123 not found');
    });

    it('should throw EventNotFoundError when event not found for publishing', async () => {
      mockEventRepository.findById.mockResolvedValue(null);

      await expect(eventService.publishEvent('123'))
        .rejects
        .toThrow('Event with ID 123 not found');
    });

    it('should throw EventNotFoundError when event not found for cancellation', async () => {
      mockEventRepository.findById.mockResolvedValue(null);

      await expect(eventService.cancelEvent('123'))
        .rejects
        .toThrow('Event with ID 123 not found');
    });

    it('should throw EventNotFoundError when event not found for completion', async () => {
      mockEventRepository.findById.mockResolvedValue(null);

      await expect(eventService.completeEvent('123'))
        .rejects
        .toThrow('Event with ID 123 not found');
    });

    it('should throw InvalidEventStatusTransitionError when trying to publish a cancelled event', async () => {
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

      mockEventRepository.findById.mockResolvedValue(mockEvent);

      await expect(eventService.publishEvent('123'))
        .rejects
        .toThrow('Cannot transition event from cancelled to published');
    });

    it('should throw InvalidEventStatusTransitionError when trying to cancel a completed event', async () => {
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

      mockEventRepository.findById.mockResolvedValue(mockEvent);

      await expect(eventService.cancelEvent('123'))
        .rejects
        .toThrow('Cannot transition event from completed to cancelled');
    });

    it('should throw InvalidEventStatusTransitionError when trying to complete a draft event', async () => {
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

      mockEventRepository.findById.mockResolvedValue(mockEvent);

      await expect(eventService.completeEvent('123'))
        .rejects
        .toThrow('Cannot transition event from draft to completed');
    });

    it('should throw InvalidEventStatusTransitionError when start time is after end time', async () => {
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() - 3600000); // 1 hour before start time

      await expect(eventService.createEvent({
        title: 'Test Event',
        description: 'Test Description',
        isPaid: true,
        hostId: '456',
        status: EventStatus.DRAFT,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime,
        endTime
      }))
        .rejects
        .toThrow('Cannot transition event from start time to end time');
    });
  });
});