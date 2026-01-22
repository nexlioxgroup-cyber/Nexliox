import { HangoutRoom, HangoutRoomStatus, HangoutRoomType } from '../../domain/models/HangoutRoom';
import { HangoutRoomRepository } from '../../domain/repositories/HangoutRoomRepository';
import { HangoutRoomService } from './HangoutRoomService';
import { EventNotFoundError } from '../../infrastructure/errors/CustomErrors';
import logger from '../../infrastructure/observability/logger';
import { databaseQueryDuration } from '../../infrastructure/observability/metrics';

/**
 * Hangout Room Service Implementation
 * 
 * This service provides business logic for managing hangout rooms in the system.
 * It handles room lifecycle management, neighborhood-based discovery, and participant management.
 * 
 * Key responsibilities:
 * - Hangout room creation, retrieval, update, and deletion
 * - Hangout room status management (draft, active, scheduled, closed)
 * - Location-based room discovery
 * - Participant management (join/leave)
 * - Data validation and business rule enforcement
 * - Error handling and logging
 */
export class HangoutRoomServiceImpl implements HangoutRoomService {
  /**
   * Constructor
   * @param hangoutRoomRepository - The repository for hangout room data access
   */
  constructor(private hangoutRoomRepository: HangoutRoomRepository) {}

  /**
   * Retrieves a hangout room by its unique identifier
   * 
   * @param id - The unique identifier of the room
   * @returns The room if found, null otherwise
   * 
   * @example
   * ```typescript
   * const room = await hangoutRoomService.getRoom('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async getRoom(id: string): Promise<HangoutRoom | null> {
    const start = Date.now();
    try {
      logger.info('Fetching hangout room by ID', { roomId: id });
      const room = await this.hangoutRoomRepository.findById(id);
      if (!room) {
        logger.info('Hangout room not found', { roomId: id });
        return null;
      }
      logger.info('Hangout room fetched successfully', { roomId: id });
      return room;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'hangout_rooms').observe(duration);
    }
  }

  /**
   * Retrieves hangout rooms within a geographic radius
   * 
   * @param latitude - The center latitude
   * @param longitude - The center longitude
   * @param radiusInKm - The radius in kilometers
   * @returns Array of rooms within the specified radius
   * 
   * @example
   * ```typescript
   * const rooms = await hangoutRoomService.getRoomsByLocation(40.7128, -74.0060, 5);
   * ```
   */
  async getRoomsByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<HangoutRoom[]> {
    const start = Date.now();
    try {
      logger.info('Fetching hangout rooms by location', { latitude, longitude, radiusInKm });
      const rooms = await this.hangoutRoomRepository.findByLocation(latitude, longitude, radiusInKm);
      logger.info('Hangout rooms fetched successfully', { latitude, longitude, radiusInKm, count: rooms.length });
      return rooms;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'hangout_rooms').observe(duration);
    }
  }

  async getRoomsByType(roomType: HangoutRoomType): Promise<HangoutRoom[]> {
    const start = Date.now();
    try {
      logger.info('Fetching hangout rooms by type', { roomType });
      const rooms = await this.hangoutRoomRepository.findByType(roomType);
      logger.info('Hangout rooms fetched successfully', { roomType, count: rooms.length });
      return rooms;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'hangout_rooms').observe(duration);
    }
  }

  async getRoomsByStatus(status: HangoutRoomStatus): Promise<HangoutRoom[]> {
    const start = Date.now();
    try {
      logger.info('Fetching hangout rooms by status', { status });
      const rooms = await this.hangoutRoomRepository.findByStatus(status);
      logger.info('Hangout rooms fetched successfully', { status, count: rooms.length });
      return rooms;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'hangout_rooms').observe(duration);
    }
  }

  async getRoomsByHost(hostId: string): Promise<HangoutRoom[]> {
    const start = Date.now();
    try {
      logger.info('Fetching hangout rooms by host', { hostId });
      const rooms = await this.hangoutRoomRepository.findByHost(hostId);
      logger.info('Hangout rooms fetched successfully', { hostId, count: rooms.length });
      return rooms;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'hangout_rooms').observe(duration);
    }
  }

  async getRoomsByTags(tags: string[]): Promise<HangoutRoom[]> {
    const start = Date.now();
    try {
      logger.info('Fetching hangout rooms by tags', { tags });
      const rooms = await this.hangoutRoomRepository.findByTags(tags);
      logger.info('Hangout rooms fetched successfully', { tags, count: rooms.length });
      return rooms;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'hangout_rooms').observe(duration);
    }
  }

  /**
   * Creates a new hangout room
   * 
   * @param room - The room data (without ID and timestamps)
   * @returns The created room with ID and timestamps
   * 
   * @example
   * ```typescript
   * const newRoom = await hangoutRoomService.createRoom({
   *   name: 'Neighborhood Coffee Hangout',
   *   description: 'A casual coffee hangout for the neighborhood',
   *   roomType: HangoutRoomType.NEIGHBORHOOD,
   *   status: HangoutRoomStatus.DRAFT,
   *   hostId: '123e4567-e89b-12d3-a456-426614174000',
   *   maxParticipants: 10
   * });
   * ```
   */
  async createRoom(room: Omit<HangoutRoom, 'id' | 'createdAt' | 'updatedAt'>): Promise<HangoutRoom> {
    const start = Date.now();
    try {
      // Validate room data
      if (!room.name || room.name.trim().length === 0) {
        logger.warn('Invalid room name', { name: room.name });
        throw new Error('Room name is required');
      }
      
      if (!room.description || room.description.trim().length === 0) {
        logger.warn('Invalid room description', { description: room.description });
        throw new Error('Room description is required');
      }
      
      if (room.maxParticipants <= 0) {
        logger.warn('Invalid max participants', { maxParticipants: room.maxParticipants });
        throw new Error('Max participants must be greater than 0');
      }
      
      // Validate location coordinates if provided
      if (room.latitude !== undefined || room.longitude !== undefined) {
        if (room.latitude === undefined || room.longitude === undefined) {
          logger.warn('Both latitude and longitude must be provided together', { latitude: room.latitude, longitude: room.longitude });
          throw new Error('Both latitude and longitude must be provided together');
        }
        
        if (room.latitude < -90 || room.latitude > 90) {
          logger.warn('Invalid latitude value', { latitude: room.latitude });
          throw new Error('Latitude must be between -90 and 90');
        }
        
        if (room.longitude < -180 || room.longitude > 180) {
          logger.warn('Invalid longitude value', { longitude: room.longitude });
          throw new Error('Longitude must be between -180 and 180');
        }
      }
      
      logger.info('Creating new hangout room', { name: room.name, hostId: room.hostId });
      const createdRoom = await this.hangoutRoomRepository.create(room);
      logger.info('Hangout room created successfully', { roomId: createdRoom.id, name: room.name });
      return createdRoom;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('create', 'hangout_rooms').observe(duration);
    }
  }

  /**
   * Updates an existing hangout room
   * 
   * @param id - The unique identifier of the room to update
   * @param room - The partial room data to update
   * @returns The updated room
   * @throws EventNotFoundError if the room doesn't exist
   * 
   * @example
   * ```typescript
   * const updatedRoom = await hangoutRoomService.updateRoom('123e4567-e89b-12d3-a456-426614174000', {
   *   name: 'Updated Neighborhood Coffee Hangout',
   *   description: 'An updated description'
   * });
   * ```
   */
  async updateRoom(id: string, room: Partial<HangoutRoom>): Promise<HangoutRoom> {
    const start = Date.now();
    try {
      logger.info('Updating hangout room', { roomId: id });
      const existingRoom = await this.hangoutRoomRepository.findById(id);
      if (!existingRoom) {
        logger.warn('Hangout room not found for update', { roomId: id });
        throw new EventNotFoundError(id);
      }
      
      // Validate location coordinates if provided
      if (room.latitude !== undefined || room.longitude !== undefined) {
        if (room.latitude === undefined || room.longitude === undefined) {
          logger.warn('Both latitude and longitude must be provided together', { latitude: room.latitude, longitude: room.longitude });
          throw new Error('Both latitude and longitude must be provided together');
        }
        
        if (room.latitude !== undefined && (room.latitude < -90 || room.latitude > 90)) {
          logger.warn('Invalid latitude value', { latitude: room.latitude });
          throw new Error('Latitude must be between -90 and 90');
        }
        
        if (room.longitude !== undefined && (room.longitude < -180 || room.longitude > 180)) {
          logger.warn('Invalid longitude value', { longitude: room.longitude });
          throw new Error('Longitude must be between -180 and 180');
        }
      }
      
      // Validate max participants if provided
      if (room.maxParticipants !== undefined && room.maxParticipants <= 0) {
        logger.warn('Invalid max participants', { maxParticipants: room.maxParticipants });
        throw new Error('Max participants must be greater than 0');
      }
      
      const updatedRoom = await this.hangoutRoomRepository.update(id, room);
      logger.info('Hangout room updated successfully', { roomId: id });
      return updatedRoom;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'hangout_rooms').observe(duration);
    }
  }

  /**
   * Deletes a hangout room
   * 
   * @param id - The unique identifier of the room to delete
   * @returns True if deleted, false if not found
   * @throws EventNotFoundError if the room doesn't exist
   * 
   * @example
   * ```typescript
   * const result = await hangoutRoomService.deleteRoom('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async deleteRoom(id: string): Promise<boolean> {
    const start = Date.now();
    try {
      logger.info('Deleting hangout room', { roomId: id });
      const room = await this.hangoutRoomRepository.findById(id);
      if (!room) {
        logger.warn('Hangout room not found for deletion', { roomId: id });
        throw new EventNotFoundError(id);
      }
      
      const result = await this.hangoutRoomRepository.delete(id);
      logger.info('Hangout room deleted successfully', { roomId: id, result });
      return result;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('delete', 'hangout_rooms').observe(duration);
    }
  }

  /**
   * Activates a hangout room, making it available for joining
   * 
   * @param id - The unique identifier of the room to activate
   * @returns The activated room
   * @throws EventNotFoundError if the room doesn't exist
   * 
   * @example
   * ```typescript
   * const activatedRoom = await hangoutRoomService.activateRoom('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async activateRoom(id: string): Promise<HangoutRoom> {
    const start = Date.now();
    try {
      logger.info('Activating hangout room', { roomId: id });
      const room = await this.hangoutRoomRepository.findById(id);
      if (!room) {
        logger.warn('Hangout room not found for activation', { roomId: id });
        throw new EventNotFoundError(id);
      }
      
      // Validate status transition
      if (room.status === HangoutRoomStatus.ACTIVE) {
        logger.info('Hangout room already active', { roomId: id });
        return room; // Already active
      }
      
      if (room.status === HangoutRoomStatus.CLOSED) {
        logger.warn('Invalid status transition for activation', { roomId: id, fromStatus: room.status });
        throw new Error(`Cannot activate a closed room`);
      }
      
      const updatedRoom = await this.hangoutRoomRepository.update(id, { status: HangoutRoomStatus.ACTIVE });
      logger.info('Hangout room activated successfully', { roomId: id });
      return updatedRoom;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'hangout_rooms').observe(duration);
    }
  }

  /**
   * Closes a hangout room
   * 
   * @param id - The unique identifier of the room to close
   * @returns The closed room
   * @throws EventNotFoundError if the room doesn't exist
   * 
   * @example
   * ```typescript
   * const closedRoom = await hangoutRoomService.closeRoom('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async closeRoom(id: string): Promise<HangoutRoom> {
    const start = Date.now();
    try {
      logger.info('Closing hangout room', { roomId: id });
      const room = await this.hangoutRoomRepository.findById(id);
      if (!room) {
        logger.warn('Hangout room not found for closing', { roomId: id });
        throw new EventNotFoundError(id);
      }
      
      // Validate status transition
      if (room.status === HangoutRoomStatus.CLOSED) {
        logger.info('Hangout room already closed', { roomId: id });
        return room; // Already closed
      }
      
      const updatedRoom = await this.hangoutRoomRepository.update(id, { status: HangoutRoomStatus.CLOSED });
      logger.info('Hangout room closed successfully', { roomId: id });
      return updatedRoom;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'hangout_rooms').observe(duration);
    }
  }

  /**
   * Adds a user to a hangout room
   * 
   * @param roomId - The unique identifier of the room
   * @param userId - The unique identifier of the user
   * @returns The updated room
   * @throws EventNotFoundError if the room doesn't exist
   * 
   * @example
   * ```typescript
   * const updatedRoom = await hangoutRoomService.joinRoom('123e4567-e89b-12d3-a456-426614174000', 'user123');
   * ```
   */
  async joinRoom(roomId: string, userId: string): Promise<HangoutRoom> {
    const start = Date.now();
    try {
      logger.info('User joining hangout room', { roomId, userId });
      const room = await this.hangoutRoomRepository.findById(roomId);
      if (!room) {
        logger.warn('Hangout room not found for joining', { roomId });
        throw new EventNotFoundError(roomId);
      }
      
      if (room.status !== HangoutRoomStatus.ACTIVE) {
        logger.warn('Cannot join inactive room', { roomId, status: room.status });
        throw new Error(`Cannot join room with status: ${room.status}`);
      }
      
      if (room.currentParticipants >= room.maxParticipants) {
        logger.warn('Room is at capacity', { roomId, current: room.currentParticipants, max: room.maxParticipants });
        throw new Error('Room is at capacity');
      }
      
      const updatedRoom = await this.hangoutRoomRepository.update(roomId, { 
        currentParticipants: room.currentParticipants + 1 
      });
      logger.info('User joined hangout room successfully', { roomId, userId });
      return updatedRoom;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'hangout_rooms').observe(duration);
    }
  }

  /**
   * Removes a user from a hangout room
   * 
   * @param roomId - The unique identifier of the room
   * @param userId - The unique identifier of the user
   * @returns The updated room
   * @throws EventNotFoundError if the room doesn't exist
   * 
   * @example
   * ```typescript
   * const updatedRoom = await hangoutRoomService.leaveRoom('123e4567-e89b-12d3-a456-426614174000', 'user123');
   * ```
   */
  async leaveRoom(roomId: string, userId: string): Promise<HangoutRoom> {
    const start = Date.now();
    try {
      logger.info('User leaving hangout room', { roomId, userId });
      const room = await this.hangoutRoomRepository.findById(roomId);
      if (!room) {
        logger.warn('Hangout room not found for leaving', { roomId });
        throw new EventNotFoundError(roomId);
      }
      
      if (room.currentParticipants <= 0) {
        logger.warn('Room has no participants to leave', { roomId, current: room.currentParticipants });
        return room;
      }
      
      const updatedRoom = await this.hangoutRoomRepository.update(roomId, { 
        currentParticipants: Math.max(0, room.currentParticipants - 1) 
      });
      logger.info('User left hangout room successfully', { roomId, userId });
      return updatedRoom;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'hangout_rooms').observe(duration);
    }
  }
}