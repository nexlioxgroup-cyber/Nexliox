import { Pool, QueryResult } from 'pg';
import { HangoutRoomRepository } from '../../domain/repositories/HangoutRoomRepository';
import { HangoutRoom, HangoutRoomStatus, HangoutRoomType } from '../../domain/models/HangoutRoom';

/**
 * Hangout Room Repository Implementation
 * 
 * This repository provides data access operations for hangout rooms in the database.
 * It handles all CRUD operations for hangout rooms and related queries.
 */
export class HangoutRoomRepositoryImpl implements HangoutRoomRepository {
  /**
   * Constructor
   * @param db - The database connection pool
   */
  constructor(private db: Pool) {}

  /**
   * Finds a hangout room by its unique identifier
   * 
   * @param id - The unique identifier of the hangout room
   * @returns The hangout room if found, null otherwise
   */
  async findById(id: string): Promise<HangoutRoom | null> {
    const query = `
      SELECT 
        id, 
        name, 
        description, 
        room_type as "roomType", 
        status, 
        latitude, 
        longitude, 
        neighborhood_radius_km as "neighborhoodRadiusKm", 
        max_participants as "maxParticipants", 
        current_participants as "currentParticipants", 
        host_id as "hostId", 
        event_id as "eventId", 
        tags, 
        scheduled_start_time as "scheduledStartTime", 
        scheduled_end_time as "scheduledEndTime", 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
      FROM hangout_rooms 
      WHERE id = $1 AND deleted_at IS NULL
    `;
    
    const result: QueryResult = await this.db.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToHangoutRoom(result.rows[0]);
  }

  /**
   * Finds hangout rooms by host ID
   * 
   * @param hostId - The host ID to search for
   * @returns Array of hangout rooms hosted by the specified user
   */
  async findByHost(hostId: string): Promise<HangoutRoom[]> {
    const query = `
      SELECT 
        id, 
        name, 
        description, 
        room_type as "roomType", 
        status, 
        latitude, 
        longitude, 
        neighborhood_radius_km as "neighborhoodRadiusKm", 
        max_participants as "maxParticipants", 
        current_participants as "currentParticipants", 
        host_id as "hostId", 
        event_id as "eventId", 
        tags, 
        scheduled_start_time as "scheduledStartTime", 
        scheduled_end_time as "scheduledEndTime", 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
      FROM hangout_rooms 
      WHERE host_id = $1 AND deleted_at IS NULL
    `;
    
    const result: QueryResult = await this.db.query(query, [hostId]);
    
    return result.rows.map(row => this.mapRowToHangoutRoom(row));
  }

  /**
   * Finds hangout rooms by status
   * 
   * @param status - The status to filter by
   * @returns Array of hangout rooms with the specified status
   */
  async findByStatus(status: HangoutRoomStatus): Promise<HangoutRoom[]> {
    const query = `
      SELECT 
        id, 
        name, 
        description, 
        room_type as "roomType", 
        status, 
        latitude, 
        longitude, 
        neighborhood_radius_km as "neighborhoodRadiusKm", 
        max_participants as "maxParticipants", 
        current_participants as "currentParticipants", 
        host_id as "hostId", 
        event_id as "eventId", 
        tags, 
        scheduled_start_time as "scheduledStartTime", 
        scheduled_end_time as "scheduledEndTime", 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
      FROM hangout_rooms 
      WHERE status = $1 AND deleted_at IS NULL
    `;
    
    const result: QueryResult = await this.db.query(query, [status]);
    
    return result.rows.map(row => this.mapRowToHangoutRoom(row));
  }

  /**
   * Finds hangout rooms by type
   * 
   * @param roomType - The room type to filter by
   * @returns Array of hangout rooms with the specified type
   */
  async findByType(roomType: HangoutRoomType): Promise<HangoutRoom[]> {
    const query = `
      SELECT 
        id, 
        name, 
        description, 
        room_type as "roomType", 
        status, 
        latitude, 
        longitude, 
        neighborhood_radius_km as "neighborhoodRadiusKm", 
        max_participants as "maxParticipants", 
        current_participants as "currentParticipants", 
        host_id as "hostId", 
        event_id as "eventId", 
        tags, 
        scheduled_start_time as "scheduledStartTime", 
        scheduled_end_time as "scheduledEndTime", 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
      FROM hangout_rooms 
      WHERE room_type = $1 AND deleted_at IS NULL
    `;
    
    const result: QueryResult = await this.db.query(query, [roomType]);
    
    return result.rows.map(row => this.mapRowToHangoutRoom(row));
  }

  /**
   * Finds hangout rooms by tags
   * 
   * @param tags - The tags to search for
   * @returns Array of hangout rooms with matching tags
   */
  async findByTags(tags: string[]): Promise<HangoutRoom[]> {
    const query = `
      SELECT 
        id, 
        name, 
        description, 
        room_type as "roomType", 
        status, 
        latitude, 
        longitude, 
        neighborhood_radius_km as "neighborhoodRadiusKm", 
        max_participants as "maxParticipants", 
        current_participants as "currentParticipants", 
        host_id as "hostId", 
        event_id as "eventId", 
        tags, 
        scheduled_start_time as "scheduledStartTime", 
        scheduled_end_time as "scheduledEndTime", 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
      FROM hangout_rooms 
      WHERE deleted_at IS NULL AND ($1 && tags)
    `;
    
    const result: QueryResult = await this.db.query(query, [tags]);
    
    return result.rows.map(row => this.mapRowToHangoutRoom(row));
  }

  /**
   * Finds hangout rooms by location within a specified radius
   * 
   * @param latitude - The center latitude
   * @param longitude - The center longitude
   * @param radiusInKm - The radius in kilometers
   * @returns Array of hangout rooms within the specified radius
   */
  async findByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<HangoutRoom[]> {
    const query = `
      SELECT 
        id, 
        name, 
        description, 
        room_type as "roomType", 
        status, 
        latitude, 
        longitude, 
        neighborhood_radius_km as "neighborhoodRadiusKm", 
        max_participants as "maxParticipants", 
        current_participants as "currentParticipants", 
        host_id as "hostId", 
        event_id as "eventId", 
        tags, 
        scheduled_start_time as "scheduledStartTime", 
        scheduled_end_time as "scheduledEndTime", 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
      FROM hangout_rooms 
      WHERE 
        deleted_at IS NULL 
        AND latitude IS NOT NULL 
        AND longitude IS NOT NULL
        AND (
          6371 * acos(
            cos(radians($1)) * 
            cos(radians(latitude)) * 
            cos(radians(longitude) - radians($2)) + 
            sin(radians($1)) * 
            sin(radians(latitude))
          )
        ) <= $3
    `;
    
    const result: QueryResult = await this.db.query(query, [latitude, longitude, radiusInKm]);
    
    return result.rows.map(row => this.mapRowToHangoutRoom(row));
  }

  /**
   * Creates a new hangout room
   * 
   * @param hangoutRoom - The hangout room data to create
   * @returns The created hangout room
   */
  async create(hangoutRoom: Omit<HangoutRoom, 'id' | 'createdAt' | 'updatedAt'>): Promise<HangoutRoom> {
    const query = `
      INSERT INTO hangout_rooms (
        name, 
        description, 
        room_type, 
        status, 
        latitude, 
        longitude, 
        neighborhood_radius_km, 
        max_participants, 
        current_participants, 
        host_id, 
        event_id, 
        tags, 
        scheduled_start_time, 
        scheduled_end_time
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING 
        id, 
        name, 
        description, 
        room_type as "roomType", 
        status, 
        latitude, 
        longitude, 
        neighborhood_radius_km as "neighborhoodRadiusKm", 
        max_participants as "maxParticipants", 
        current_participants as "currentParticipants", 
        host_id as "hostId", 
        event_id as "eventId", 
        tags, 
        scheduled_start_time as "scheduledStartTime", 
        scheduled_end_time as "scheduledEndTime", 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
    `;
    
    const result: QueryResult = await this.db.query(query, [
      hangoutRoom.name,
      hangoutRoom.description,
      hangoutRoom.roomType,
      hangoutRoom.status,
      hangoutRoom.latitude,
      hangoutRoom.longitude,
      hangoutRoom.neighborhoodRadiusKm,
      hangoutRoom.maxParticipants,
      hangoutRoom.currentParticipants,
      hangoutRoom.hostId,
      hangoutRoom.eventId,
      hangoutRoom.tags,
      hangoutRoom.scheduledStartTime || null,
      hangoutRoom.scheduledEndTime || null
    ]);
    
    return this.mapRowToHangoutRoom(result.rows[0]);
  }

  /**
   * Updates an existing hangout room
   * 
   * @param id - The unique identifier of the hangout room to update
   * @param hangoutRoom - The partial hangout room data to update
   * @returns The updated hangout room
   */
  async update(id: string, hangoutRoom: Partial<HangoutRoom>): Promise<HangoutRoom> {
    // Build dynamic query based on provided fields
    const fields: string[] = [];
    const values: any[] = [];
    let valueIndex = 2; // Start from 2 because $1 is the ID

    if (hangoutRoom.name !== undefined) {
      fields.push(`name = $${valueIndex}`);
      values.push(hangoutRoom.name);
      valueIndex++;
    }
    if (hangoutRoom.description !== undefined) {
      fields.push(`description = $${valueIndex}`);
      values.push(hangoutRoom.description);
      valueIndex++;
    }
    if (hangoutRoom.roomType !== undefined) {
      fields.push(`room_type = $${valueIndex}`);
      values.push(hangoutRoom.roomType);
      valueIndex++;
    }
    if (hangoutRoom.status !== undefined) {
      fields.push(`status = $${valueIndex}`);
      values.push(hangoutRoom.status);
      valueIndex++;
    }
    if (hangoutRoom.latitude !== undefined) {
      fields.push(`latitude = $${valueIndex}`);
      values.push(hangoutRoom.latitude);
      valueIndex++;
    }
    if (hangoutRoom.longitude !== undefined) {
      fields.push(`longitude = $${valueIndex}`);
      values.push(hangoutRoom.longitude);
      valueIndex++;
    }
    if (hangoutRoom.neighborhoodRadiusKm !== undefined) {
      fields.push(`neighborhood_radius_km = $${valueIndex}`);
      values.push(hangoutRoom.neighborhoodRadiusKm);
      valueIndex++;
    }
    if (hangoutRoom.maxParticipants !== undefined) {
      fields.push(`max_participants = $${valueIndex}`);
      values.push(hangoutRoom.maxParticipants);
      valueIndex++;
    }
    if (hangoutRoom.currentParticipants !== undefined) {
      fields.push(`current_participants = $${valueIndex}`);
      values.push(hangoutRoom.currentParticipants);
      valueIndex++;
    }
    if (hangoutRoom.hostId !== undefined) {
      fields.push(`host_id = $${valueIndex}`);
      values.push(hangoutRoom.hostId);
      valueIndex++;
    }
    if (hangoutRoom.eventId !== undefined) {
      fields.push(`event_id = $${valueIndex}`);
      values.push(hangoutRoom.eventId);
      valueIndex++;
    }
    if (hangoutRoom.tags !== undefined) {
      fields.push(`tags = $${valueIndex}`);
      values.push(hangoutRoom.tags);
      valueIndex++;
    }
    if (hangoutRoom.scheduledStartTime !== undefined) {
      fields.push(`scheduled_start_time = $${valueIndex}`);
      values.push(hangoutRoom.scheduledStartTime);
      valueIndex++;
    }
    if (hangoutRoom.scheduledEndTime !== undefined) {
      fields.push(`scheduled_end_time = $${valueIndex}`);
      values.push(hangoutRoom.scheduledEndTime);
      valueIndex++;
    }

    // Add ID to the end of values array
    values.push(id);

    const query = `
      UPDATE hangout_rooms 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${valueIndex}
      RETURNING 
        id, 
        name, 
        description, 
        room_type as "roomType", 
        status, 
        latitude, 
        longitude, 
        neighborhood_radius_km as "neighborhoodRadiusKm", 
        max_participants as "maxParticipants", 
        current_participants as "currentParticipants", 
        host_id as "hostId", 
        event_id as "eventId", 
        tags, 
        scheduled_start_time as "scheduledStartTime", 
        scheduled_end_time as "scheduledEndTime", 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
    `;

    const result: QueryResult = await this.db.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error(`Hangout room with ID ${id} not found`);
    }
    
    return this.mapRowToHangoutRoom(result.rows[0]);
  }

  /**
   * Deletes a hangout room (soft delete)
   * 
   * @param id - The unique identifier of the hangout room to delete
   * @returns True if deleted, false if not found
   */
  async delete(id: string): Promise<boolean> {
    const query = `
      UPDATE hangout_rooms 
      SET deleted_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND deleted_at IS NULL
      RETURNING id
    `;
    
    const result: QueryResult = await this.db.query(query, [id]);
    
    return result.rows.length > 0;
  }

  /**
   * Soft deletes a hangout room (marks as deleted without removing from database)
   * 
   * @param id - The unique identifier of the hangout room to soft delete
   * @returns The soft deleted hangout room
   */
  async softDelete(id: string): Promise<HangoutRoom> {
    const query = `
      UPDATE hangout_rooms 
      SET deleted_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND deleted_at IS NULL
      RETURNING 
        id, 
        name, 
        description, 
        room_type as "roomType", 
        status, 
        latitude, 
        longitude, 
        neighborhood_radius_km as "neighborhoodRadiusKm", 
        max_participants as "maxParticipants", 
        current_participants as "currentParticipants", 
        host_id as "hostId", 
        event_id as "eventId", 
        tags, 
        scheduled_start_time as "scheduledStartTime", 
        scheduled_end_time as "scheduledEndTime", 
        created_at as "createdAt", 
        updated_at as "updatedAt", 
        deleted_at as "deletedAt"
    `;
    
    const result: QueryResult = await this.db.query(query, [id]);
    
    if (result.rows.length === 0) {
      throw new Error(`Hangout room with ID ${id} not found`);
    }
    
    return this.mapRowToHangoutRoom(result.rows[0]);
  }

  /**
   * Maps a database row to a HangoutRoom domain model
   * 
   * @param row - The database row to map
   * @returns The mapped HangoutRoom
   */
  private mapRowToHangoutRoom(row: any): HangoutRoom {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      roomType: row.roomType,
      status: row.status,
      latitude: row.latitude,
      longitude: row.longitude,
      neighborhoodRadiusKm: row.neighborhoodRadiusKm,
      maxParticipants: row.maxParticipants,
      currentParticipants: row.currentParticipants,
      hostId: row.hostId,
      eventId: row.eventId,
      tags: row.tags,
      scheduledStartTime: row.scheduledStartTime,
      scheduledEndTime: row.scheduledEndTime,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      deletedAt: row.deletedAt
    };
  }
}