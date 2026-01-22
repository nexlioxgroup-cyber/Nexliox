import { Pool, QueryResult } from 'pg';
import { Event, EventStatus, EventType } from '../../domain/models/Event';
import { EventRepository } from '../../domain/repositories/EventRepository';

/**
 * Event Repository Implementation
 * 
 * This repository provides data access operations for events using PostgreSQL database.
 * It handles all CRUD operations for events, including soft deletion and complex queries.
 * 
 * Key responsibilities:
 * - Database connection management
 * - SQL query execution
 * - Data mapping between database rows and domain models
 * - Transaction handling
 */
export class EventRepositoryImpl implements EventRepository {
  /**
   * Constructor
   * @param db - The PostgreSQL database connection pool
   */
  constructor(private db: Pool) {}

  /**
   * Find an event by its ID
   * 
   * @param id - The unique identifier of the event
   * @returns The event if found, null otherwise
   * 
   * @example
   * ```typescript
   * const event = await eventRepository.findById('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async findById(id: string): Promise<Event | null> {
    const query = `
      SELECT id, title, description, is_paid, recurrence_spec, host_id, status, event_type, location, 
             start_time, end_time, created_at, updated_at, deleted_at
      FROM events 
      WHERE id = $1 AND deleted_at IS NULL
    `;
    const result: QueryResult = await this.db.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToEvent(result.rows[0]) : null;
  }

  /**
   * Find events by host ID
   * 
   * @param hostId - The unique identifier of the host user
   * @returns Array of events hosted by the user
   * 
   * @example
   * ```typescript
   * const events = await eventRepository.findByHostId('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async findByHostId(hostId: string): Promise<Event[]> {
    const query = `
      SELECT id, title, description, is_paid, recurrence_spec, host_id, status, event_type, location, 
             start_time, end_time, created_at, updated_at, deleted_at
      FROM events 
      WHERE host_id = $1 AND deleted_at IS NULL
      ORDER BY start_time ASC
    `;
    const result: QueryResult = await this.db.query(query, [hostId]);
    return result.rows.map((row: any) => this.mapRowToEvent(row));
  }

  async findByStatus(status: EventStatus): Promise<Event[]> {
    const query = `
      SELECT id, title, description, is_paid, recurrence_spec, host_id, status, event_type, location, 
             start_time, end_time, created_at, updated_at, deleted_at
      FROM events 
      WHERE status = $1 AND deleted_at IS NULL
      ORDER BY start_time ASC
    `;
    const result: QueryResult = await this.db.query(query, [status]);
    return result.rows.map((row: any) => this.mapRowToEvent(row));
  }

  async findByEventType(eventType: EventType): Promise<Event[]> {
    const query = `
      SELECT id, title, description, is_paid, recurrence_spec, host_id, status, event_type, location, 
             start_time, end_time, created_at, updated_at, deleted_at
      FROM events 
      WHERE event_type = $1 AND deleted_at IS NULL
      ORDER BY start_time ASC
    `;
    const result: QueryResult = await this.db.query(query, [eventType]);
    return result.rows.map((row: any) => this.mapRowToEvent(row));
  }

  /**
   * Find events within a time range
   * 
   * @param startTime - The start of the time range
   * @param endTime - The end of the time range
   * @returns Array of events within the time range
   * 
   * @example
   * ```typescript
   * const events = await eventRepository.findByTimeRange(
   *   new Date('2025-12-01T00:00:00Z'),
   *   new Date('2025-12-31T23:59:59Z')
   * );
   * ```
   */
  async findByTimeRange(startTime: Date, endTime: Date): Promise<Event[]> {
    const query = `
      SELECT id, title, description, is_paid, recurrence_spec, host_id, status, event_type, location, 
             start_time, end_time, created_at, updated_at, deleted_at
      FROM events 
      WHERE start_time >= $1 AND end_time <= $2 AND deleted_at IS NULL
      ORDER BY start_time ASC
    `;
    const result: QueryResult = await this.db.query(query, [startTime, endTime]);
    return result.rows.map((row: any) => this.mapRowToEvent(row));
  }

  async findByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<Event[]> {
    // Calculate the bounding box for performance
    const latRange = radiusInKm / 111.0; // Roughly 111km per degree of latitude
    const lonRange = radiusInKm / (111.0 * Math.cos(latitude * Math.PI / 180)); // Adjust for longitude
    
    const query = `
      SELECT id, title, description, is_paid, recurrence_spec, host_id, status, event_type, location, 
             start_time, end_time, created_at, updated_at, deleted_at,
             latitude, longitude
      FROM events 
      WHERE deleted_at IS NULL
        AND latitude IS NOT NULL 
        AND longitude IS NOT NULL
        AND ABS($1 - latitude) <= $3
        AND ABS($2 - longitude) <= $4
        AND (
          6371 * acos(
            cos(radians($1)) * 
            cos(radians(latitude)) * 
            cos(radians(longitude) - radians($2)) + 
            sin(radians($1)) * 
            sin(radians(latitude))
          )
        ) <= $5
      ORDER BY start_time ASC
    `;
    const result: QueryResult = await this.db.query(query, [latitude, longitude, latRange, lonRange, radiusInKm]);
    return result.rows.map((row: any) => this.mapRowToEvent(row));
  }

  async create(event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>): Promise<Event> {
    const query = `
      INSERT INTO events (title, description, is_paid, recurrence_spec, host_id, status, event_type, location, latitude, longitude, start_time, end_time)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING id, title, description, is_paid, recurrence_spec, host_id, status, event_type, location, latitude, longitude, start_time, end_time, created_at, updated_at, deleted_at
    `;
    const values = [
      event.title,
      event.description,
      event.isPaid,
      event.recurrenceSpec,
      event.hostId,
      event.status,
      event.eventType,
      event.location,
      event.latitude,
      event.longitude,
      event.startTime,
      event.endTime
    ];
    
    const result: QueryResult = await this.db.query(query, values);
    return this.mapRowToEvent(result.rows[0]);
  }

  async update(id: string, event: Partial<Event>): Promise<Event> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (event.title !== undefined) {
      fields.push(`title = $${index++}`);
      values.push(event.title);
    }
    if (event.description !== undefined) {
      fields.push(`description = $${index++}`);
      values.push(event.description);
    }
    if (event.isPaid !== undefined) {
      fields.push(`is_paid = $${index++}`);
      values.push(event.isPaid);
    }
    if (event.recurrenceSpec !== undefined) {
      fields.push(`recurrence_spec = $${index++}`);
      values.push(event.recurrenceSpec);
    }
    if (event.hostId !== undefined) {
      fields.push(`host_id = $${index++}`);
      values.push(event.hostId);
    }
    if (event.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(event.status);
    }
    if (event.eventType !== undefined) {
      fields.push(`event_type = $${index++}`);
      values.push(event.eventType);
    }
    if (event.location !== undefined) {
      fields.push(`location = $${index++}`);
      values.push(event.location);
    }
    if (event.latitude !== undefined) {
      fields.push(`latitude = $${index++}`);
      values.push(event.latitude);
    }
    if (event.longitude !== undefined) {
      fields.push(`longitude = $${index++}`);
      values.push(event.longitude);
    }
    if (event.startTime !== undefined) {
      fields.push(`start_time = $${index++}`);
      values.push(event.startTime);
    }
    if (event.endTime !== undefined) {
      fields.push(`end_time = $${index++}`);
      values.push(event.endTime);
    }
    if (event.deletedAt !== undefined) {
      fields.push(`deleted_at = $${index++}`);
      values.push(event.deletedAt);
    }

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);
    const query = `
      UPDATE events 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING id, title, description, is_paid, recurrence_spec, host_id, status, event_type, location, start_time, end_time, created_at, updated_at, deleted_at
    `;

    const result: QueryResult = await this.db.query(query, values);
    if (result.rows.length === 0) {
      throw new Error('Event not found');
    }
    return this.mapRowToEvent(result.rows[0]);
  }

  async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM events WHERE id = $1';
    const result: QueryResult = await this.db.query(query, [id]);
    return result.rowCount! > 0;
  }

  async softDelete(id: string): Promise<Event> {
    const query = `
      UPDATE events 
      SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, title, description, is_paid, recurrence_spec, host_id, status, event_type, location, start_time, end_time, created_at, updated_at, deleted_at
    `;
    const result: QueryResult = await this.db.query(query, [id]);
    if (result.rows.length === 0) {
      throw new Error('Event not found');
    }
    return this.mapRowToEvent(result.rows[0]);
  }

  private mapRowToEvent(row: any): Event {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      isPaid: row.is_paid,
      recurrenceSpec: row.recurrence_spec,
      hostId: row.host_id,
      status: row.status as EventStatus,
      eventType: row.event_type as EventType,
      location: row.location,
      latitude: row.latitude,
      longitude: row.longitude,
      startTime: row.start_time,
      endTime: row.end_time,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at
    };
  }
}