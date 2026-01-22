import { Event, EventStatus, EventType } from '../../domain/models/Event';
import { EventRepository } from '../../domain/repositories/EventRepository';
import { EventService } from './EventService';
import { EventNotFoundError, InvalidEventStatusTransitionError } from '../../infrastructure/errors/CustomErrors';
import logger from '../../infrastructure/observability/logger';
import { databaseQueryDuration } from '../../infrastructure/observability/metrics';

/**
 * Event Service Implementation
 * 
 * This service provides business logic for managing events in the system.
 * It handles event lifecycle management, status transitions, and data validation.
 * 
 * Key responsibilities:
 * - Event creation, retrieval, update, and deletion
 * - Event status management (draft, published, cancelled, completed)
 * - Data validation and business rule enforcement
 * - Error handling and logging
 */
export class EventServiceImpl implements EventService {
  /**
   * Constructor
   * @param eventRepository - The repository for event data access
   */
  constructor(private eventRepository: EventRepository) {}

  /**
   * Retrieves an event by its unique identifier
   * 
   * @param id - The unique identifier of the event
   * @returns The event if found, null otherwise
   * 
   * @example
   * ```typescript
   * const event = await eventService.getEvent('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async getEvent(id: string): Promise<Event | null> {
    const start = Date.now();
    try {
      logger.info('Fetching event by ID', { eventId: id });
      const event = await this.eventRepository.findById(id);
      if (!event) {
        logger.info('Event not found', { eventId: id });
        return null;
      }
      logger.info('Event fetched successfully', { eventId: id });
      return event;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'events').observe(duration);
    }
  }

  /**
   * Retrieves all events hosted by a specific user
   * 
   * @param hostId - The unique identifier of the host user
   * @returns Array of events hosted by the user
   * 
   * @example
   * ```typescript
   * const events = await eventService.getEventsByHost('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async getEventsByHost(hostId: string): Promise<Event[]> {
    const start = Date.now();
    try {
      logger.info('Fetching events by host ID', { hostId });
      const events = await this.eventRepository.findByHostId(hostId);
      logger.info('Events fetched successfully', { hostId, count: events.length });
      return events;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'events').observe(duration);
    }
  }

  /**
   * Retrieves all events with a specific status
   * 
   * @param status - The status to filter events by
   * @returns Array of events with the specified status
   * 
   * @example
   * ```typescript
   * const publishedEvents = await eventService.getEventsByStatus(EventStatus.PUBLISHED);
   * ```
   */
  async getEventsByStatus(status: EventStatus): Promise<Event[]> {
    const start = Date.now();
    try {
      logger.info('Fetching events by status', { status });
      const events = await this.eventRepository.findByStatus(status);
      logger.info('Events fetched successfully', { status, count: events.length });
      return events;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'events').observe(duration);
    }
  }

  /**
   * Retrieves all events of a specific type
   * 
   * @param eventType - The type of events to retrieve
   * @returns Array of events with the specified type
   * 
   * @example
   * ```typescript
   * const publicEvents = await eventService.getEventsByType(EventType.PUBLIC);
   * ```
   */
  async getEventsByType(eventType: EventType): Promise<Event[]> {
    const start = Date.now();
    try {
      logger.info('Fetching events by type', { eventType });
      const events = await this.eventRepository.findByEventType(eventType);
      logger.info('Events fetched successfully', { eventType, count: events.length });
      return events;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'events').observe(duration);
    }
  }

  /**
   * Retrieves all events within a specific time range
   * 
   * @param startTime - The start of the time range
   * @param endTime - The end of the time range
   * @returns Array of events within the time range
   * 
   * @example
   * ```typescript
   * const events = await eventService.getEventsByTimeRange(
   *   new Date('2025-12-01T00:00:00Z'),
   *   new Date('2025-12-31T23:59:59Z')
   * );
   * ```
   */
  async getEventsByTimeRange(startTime: Date, endTime: Date): Promise<Event[]> {
    const start = Date.now();
    try {
      logger.info('Fetching events by time range', { startTime, endTime });
      const events = await this.eventRepository.findByTimeRange(startTime, endTime);
      logger.info('Events fetched successfully', { startTime, endTime, count: events.length });
      return events;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'events').observe(duration);
    }
  }

  /**
   * Retrieves all events within a geographic radius
   * 
   * @param latitude - The center latitude
   * @param longitude - The center longitude
   * @param radiusInKm - The radius in kilometers
   * @returns Array of events within the specified radius
   * 
   * @example
   * ```typescript
   * const nearbyEvents = await eventService.getEventsByLocation(40.7128, -74.0060, 5);
   * ```
   */
  async getEventsByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<Event[]> {
    const start = Date.now();
    try {
      logger.info('Fetching events by location', { latitude, longitude, radiusInKm });
      const events = await this.eventRepository.findByLocation(latitude, longitude, radiusInKm);
      logger.info('Events fetched successfully', { latitude, longitude, radiusInKm, count: events.length });
      return events;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'events').observe(duration);
    }
  }

  /**
   * Creates a new event
   * 
   * @param event - The event data (without ID and timestamps)
   * @returns The created event with ID and timestamps
   * @throws InvalidEventStatusTransitionError if start time is after end time
   * 
   * @example
   * ```typescript
   * const newEvent = await eventService.createEvent({
   *   title: 'Team Meeting',
   *   description: 'Weekly team meeting',
   *   isPaid: false,
   *   hostId: '123e4567-e89b-12d3-a456-426614174000',
   *   status: EventStatus.DRAFT,
   *   eventType: EventType.PRIVATE,
   *   startTime: new Date('2025-12-01T10:00:00Z'),
   *   endTime: new Date('2025-12-01T11:00:00Z')
   * });
   * ```
   */
  async createEvent(event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>): Promise<Event> {
    const start = Date.now();
    try {
      // Validate event data
      if (event.startTime >= event.endTime) {
        logger.warn('Invalid event time range', { startTime: event.startTime, endTime: event.endTime });
        throw new InvalidEventStatusTransitionError('start time', 'end time');
      }
      
      // Validate location coordinates if provided
      if (event.latitude !== undefined || event.longitude !== undefined) {
        if (event.latitude === undefined || event.longitude === undefined) {
          logger.warn('Both latitude and longitude must be provided together', { latitude: event.latitude, longitude: event.longitude });
          throw new Error('Both latitude and longitude must be provided together');
        }
        
        if (event.latitude < -90 || event.latitude > 90) {
          logger.warn('Invalid latitude value', { latitude: event.latitude });
          throw new Error('Latitude must be between -90 and 90');
        }
        
        if (event.longitude < -180 || event.longitude > 180) {
          logger.warn('Invalid longitude value', { longitude: event.longitude });
          throw new Error('Longitude must be between -180 and 180');
        }
      }
      
      logger.info('Creating new event', { title: event.title, hostId: event.hostId });
      const createdEvent = await this.eventRepository.create(event);
      logger.info('Event created successfully', { eventId: createdEvent.id, title: event.title });
      return createdEvent;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('create', 'events').observe(duration);
    }
  }

  /**
   * Creates a new surprise event
   * 
   * @param event - The surprise event data (without ID and timestamps)
   * @returns The created surprise event with ID and timestamps
   * 
   * @example
   * ```typescript
   * const surpriseEvent = await eventService.createSurpriseEvent({
   *   title: 'Flash Mob Dance',
   *   description: 'Spontaneous dance challenge in the park',
   *   isPaid: false,
   *   hostId: '123e4567-e89b-12d3-a456-426614174000',
   *   eventType: EventType.SURPRISE,
   *   startTime: new Date(),
   *   endTime: new Date(Date.now() + 3600000), // 1 hour from now
   *   latitude: 40.7128,
   *   longitude: -74.0060
   * });
   * ```
   */
  async createSurpriseEvent(event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>): Promise<Event> {
    const start = Date.now();
    try {
      // Validate event data
      if (event.startTime >= event.endTime) {
        logger.warn('Invalid event time range', { startTime: event.startTime, endTime: event.endTime });
        throw new InvalidEventStatusTransitionError('start time', 'end time');
      }
      
      // Surprise events must have location coordinates
      if (event.latitude === undefined || event.longitude === undefined) {
        logger.warn('Surprise events must have location coordinates', { latitude: event.latitude, longitude: event.longitude });
        throw new Error('Surprise events must have location coordinates');
      }
      
      if (event.latitude < -90 || event.latitude > 90) {
        logger.warn('Invalid latitude value', { latitude: event.latitude });
        throw new Error('Latitude must be between -90 and 90');
      }
      
      if (event.longitude < -180 || event.longitude > 180) {
        logger.warn('Invalid longitude value', { longitude: event.longitude });
        throw new Error('Longitude must be between -180 and 180');
      }
      
      // Set event type to surprise
      const surpriseEvent = {
        ...event,
        eventType: EventType.SURPRISE
      };
      
      logger.info('Creating new surprise event', { title: event.title, hostId: event.hostId });
      const createdEvent = await this.eventRepository.create(surpriseEvent);
      logger.info('Surprise event created successfully', { eventId: createdEvent.id, title: event.title });
      return createdEvent;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('create', 'surprise_events').observe(duration);
    }
  }

  /**
   * Updates an existing event
   * 
   * @param id - The unique identifier of the event to update
   * @param event - The partial event data to update
   * @returns The updated event
   * @throws EventNotFoundError if the event doesn't exist
   * 
   * @example
   * ```typescript
   * const updatedEvent = await eventService.updateEvent('123e4567-e89b-12d3-a456-426614174000', {
   *   title: 'Updated Team Meeting',
   *   description: 'Updated weekly team meeting'
   * });
   * ```
   */
  async updateEvent(id: string, event: Partial<Event>): Promise<Event> {
    const start = Date.now();
    try {
      logger.info('Updating event', { eventId: id });
      const existingEvent = await this.eventRepository.findById(id);
      if (!existingEvent) {
        logger.warn('Event not found for update', { eventId: id });
        throw new EventNotFoundError(id);
      }
      
      // Validate location coordinates if provided
      if (event.latitude !== undefined || event.longitude !== undefined) {
        if (event.latitude === undefined || event.longitude === undefined) {
          logger.warn('Both latitude and longitude must be provided together', { latitude: event.latitude, longitude: event.longitude });
          throw new Error('Both latitude and longitude must be provided together');
        }
        
        if (event.latitude !== undefined && (event.latitude < -90 || event.latitude > 90)) {
          logger.warn('Invalid latitude value', { latitude: event.latitude });
          throw new Error('Latitude must be between -90 and 90');
        }
        
        if (event.longitude !== undefined && (event.longitude < -180 || event.longitude > 180)) {
          logger.warn('Invalid longitude value', { longitude: event.longitude });
          throw new Error('Longitude must be between -180 and 180');
        }
      }
      
      const updatedEvent = await this.eventRepository.update(id, event);
      logger.info('Event updated successfully', { eventId: id });
      return updatedEvent;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'events').observe(duration);
    }
  }

  /**
   * Deletes an event
   * 
   * @param id - The unique identifier of the event to delete
   * @returns True if deleted, false if not found
   * @throws EventNotFoundError if the event doesn't exist
   * 
   * @example
   * ```typescript
   * const result = await eventService.deleteEvent('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async deleteEvent(id: string): Promise<boolean> {
    const start = Date.now();
    try {
      logger.info('Deleting event', { eventId: id });
      const event = await this.eventRepository.findById(id);
      if (!event) {
        logger.warn('Event not found for deletion', { eventId: id });
        throw new EventNotFoundError(id);
      }
      
      const result = await this.eventRepository.delete(id);
      logger.info('Event deleted successfully', { eventId: id, result });
      return result;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('delete', 'events').observe(duration);
    }
  }

  /**
   * Publishes an event, making it visible to users
   * 
   * @param id - The unique identifier of the event to publish
   * @returns The published event
   * @throws EventNotFoundError if the event doesn't exist
   * @throws InvalidEventStatusTransitionError if the event cannot be published
   * 
   * @example
   * ```typescript
   * const publishedEvent = await eventService.publishEvent('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async publishEvent(id: string): Promise<Event> {
    const start = Date.now();
    try {
      logger.info('Publishing event', { eventId: id });
      const event = await this.eventRepository.findById(id);
      if (!event) {
        logger.warn('Event not found for publishing', { eventId: id });
        throw new EventNotFoundError(id);
      }
      
      // Validate status transition
      if (event.status === EventStatus.PUBLISHED) {
        logger.info('Event already published', { eventId: id });
        return event; // Already published
      }
      
      if (event.status === EventStatus.CANCELLED || event.status === EventStatus.COMPLETED) {
        logger.warn('Invalid status transition for publishing', { eventId: id, fromStatus: event.status });
        throw new InvalidEventStatusTransitionError(event.status, EventStatus.PUBLISHED);
      }
      
      const updatedEvent = await this.eventRepository.update(id, { status: EventStatus.PUBLISHED });
      logger.info('Event published successfully', { eventId: id });
      return updatedEvent;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'events').observe(duration);
    }
  }

  /**
   * Cancels an event
   * 
   * @param id - The unique identifier of the event to cancel
   * @returns The cancelled event
   * @throws EventNotFoundError if the event doesn't exist
   * @throws InvalidEventStatusTransitionError if the event cannot be cancelled
   * 
   * @example
   * ```typescript
   * const cancelledEvent = await eventService.cancelEvent('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async cancelEvent(id: string): Promise<Event> {
    const start = Date.now();
    try {
      logger.info('Cancelling event', { eventId: id });
      const event = await this.eventRepository.findById(id);
      if (!event) {
        logger.warn('Event not found for cancellation', { eventId: id });
        throw new EventNotFoundError(id);
      }
      
      // Validate status transition
      if (event.status === EventStatus.CANCELLED) {
        logger.info('Event already cancelled', { eventId: id });
        return event; // Already cancelled
      }
      
      if (event.status === EventStatus.COMPLETED) {
        logger.warn('Invalid status transition for cancellation', { eventId: id, fromStatus: event.status });
        throw new InvalidEventStatusTransitionError(event.status, EventStatus.CANCELLED);
      }
      
      const updatedEvent = await this.eventRepository.update(id, { status: EventStatus.CANCELLED });
      logger.info('Event cancelled successfully', { eventId: id });
      return updatedEvent;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'events').observe(duration);
    }
  }

  /**
   * Marks an event as completed
   * 
   * @param id - The unique identifier of the event to complete
   * @returns The completed event
   * @throws EventNotFoundError if the event doesn't exist
   * @throws InvalidEventStatusTransitionError if the event cannot be completed
   * 
   * @example
   * ```typescript
   * const completedEvent = await eventService.completeEvent('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async completeEvent(id: string): Promise<Event> {
    const start = Date.now();
    try {
      logger.info('Completing event', { eventId: id });
      const event = await this.eventRepository.findById(id);
      if (!event) {
        logger.warn('Event not found for completion', { eventId: id });
        throw new EventNotFoundError(id);
      }
      
      // Validate status transition
      if (event.status === EventStatus.COMPLETED) {
        logger.info('Event already completed', { eventId: id });
        return event; // Already completed
      }
      
      if (event.status !== EventStatus.PUBLISHED) {
        logger.warn('Invalid status transition for completion', { eventId: id, fromStatus: event.status });
        throw new InvalidEventStatusTransitionError(event.status, EventStatus.COMPLETED);
      }
      
      const updatedEvent = await this.eventRepository.update(id, { status: EventStatus.COMPLETED });
      logger.info('Event completed successfully', { eventId: id });
      return updatedEvent;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'events').observe(duration);
    }
  }
}