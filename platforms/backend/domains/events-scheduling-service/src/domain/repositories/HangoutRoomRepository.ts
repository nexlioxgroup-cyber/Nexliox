import { HangoutRoom, HangoutRoomStatus, HangoutRoomType } from '../models/HangoutRoom';

/**
 * Hangout Room Repository Interface
 * Defines the contract for hangout room data access operations
 */
export interface HangoutRoomRepository {
  /**
   * Find a hangout room by its ID
   * @param id The room ID
   * @returns The room or null if not found
   */
  findById(id: string): Promise<HangoutRoom | null>;

  /**
   * Find hangout rooms by location
   * @param latitude The center latitude
   * @param longitude The center longitude
   * @param radiusInKm The radius in kilometers
   * @returns Array of rooms within the specified radius
   */
  findByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<HangoutRoom[]>;

  /**
   * Find hangout rooms by type
   * @param roomType The room type
   * @returns Array of rooms with the specified type
   */
  findByType(roomType: HangoutRoomType): Promise<HangoutRoom[]>;

  /**
   * Find hangout rooms by status
   * @param status The room status
   * @returns Array of rooms with the specified status
   */
  findByStatus(status: HangoutRoomStatus): Promise<HangoutRoom[]>;

  /**
   * Find hangout rooms by host
   * @param hostId The host user ID
   * @returns Array of rooms hosted by the user
   */
  findByHost(hostId: string): Promise<HangoutRoom[]>;

  /**
   * Find hangout rooms by tags
   * @param tags The tags to search for
   * @returns Array of rooms with matching tags
   */
  findByTags(tags: string[]): Promise<HangoutRoom[]>;

  /**
   * Create a new hangout room
   * @param room The room data (without ID and timestamps)
   * @returns The created room with ID and timestamps
   */
  create(room: Omit<HangoutRoom, 'id' | 'createdAt' | 'updatedAt'>): Promise<HangoutRoom>;

  /**
   * Update an existing hangout room
   * @param id The room ID
   * @param room The partial room data to update
   * @returns The updated room
   */
  update(id: string, room: Partial<HangoutRoom>): Promise<HangoutRoom>;

  /**
   * Delete a hangout room permanently
   * @param id The room ID
   * @returns True if deleted, false if not found
   */
  delete(id: string): Promise<boolean>;

  /**
   * Soft delete a hangout room (mark as deleted without removing from database)
   * @param id The room ID
   * @returns The soft deleted room
   */
  softDelete(id: string): Promise<HangoutRoom>;
}