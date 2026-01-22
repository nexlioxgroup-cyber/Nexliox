import { Event, EventStatus, EventType } from '../models/Event';

/**
 * Event Repository Interface
 * Defines the contract for event data access operations
 */
export interface EventRepository {
  /**
   * Find an event by its ID
   * @param id The event ID
   * @returns The event or null if not found
   */
  findById(id: string): Promise<Event | null>;

  /**
   * Find events by host ID
   * @param hostId The host user ID
   * @returns Array of events hosted by the user
   */
  findByHostId(hostId: string): Promise<Event[]>;

  /**
   * Find events by status
   * @param status The event status
   * @returns Array of events with the specified status
   */
  findByStatus(status: EventStatus): Promise<Event[]>;

  /**
   * Find events by event type
   * @param eventType The event type
   * @returns Array of events with the specified type
   */
  findByEventType(eventType: EventType): Promise<Event[]>;

  /**
   * Find events within a time range
   * @param startTime The start time
   * @param endTime The end time
   * @returns Array of events within the time range
   */
  findByTimeRange(startTime: Date, endTime: Date): Promise<Event[]>;

  /**
   * Find events within a geographic radius
   * @param latitude The center latitude
   * @param longitude The center longitude
   * @param radiusInKm The radius in kilometers
   * @returns Array of events within the specified radius
   */
  findByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<Event[]>;

  /**
   * Create a new event
   * @param event The event data (without ID and timestamps)
   * @returns The created event with ID and timestamps
   */
  create(event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>): Promise<Event>;

  /**
   * Update an existing event
   * @param id The event ID
   * @param event The partial event data to update
   * @returns The updated event
   */
  update(id: string, event: Partial<Event>): Promise<Event>;

  /**
   * Delete an event permanently
   * @param id The event ID
   * @returns True if deleted, false if not found
   */
  delete(id: string): Promise<boolean>;

  /**
   * Soft delete an event (mark as deleted without removing from database)
   * @param id The event ID
   * @returns The soft deleted event
   */
  softDelete(id: string): Promise<Event>;
}