import { HangoutRoom, HangoutRoomStatus, HangoutRoomType } from '../../domain/models/HangoutRoom';
import { HangoutRoomService } from './HangoutRoomService';
import { DynamicRoomService } from './DynamicRoomService';
import logger from '../../infrastructure/observability/logger';

/**
 * Dynamic Room Service Implementation
 * 
 * This service provides business logic for creating dynamic rooms based on user activity and local trends.
 * It monitors activity levels and trend keywords to automatically create relevant hangout rooms.
 * 
 * Key responsibilities:
 * - Evaluating when to create dynamic rooms based on activity thresholds
 * - Creating rooms based on local trends and user interests
 * - Managing dynamic room lifecycle
 * - Data validation and business rule enforcement
 * - Error handling and logging
 */
export class DynamicRoomServiceImpl implements DynamicRoomService {
  /**
   * Constructor
   * @param hangoutRoomService - The service for managing hangout rooms
   */
  constructor(private hangoutRoomService: HangoutRoomService) {}

  /**
   * Creates a dynamic room based on user activity and local trends
   * 
   * @param params - Parameters for creating the dynamic room
   * @returns The created dynamic room
   * 
   * @example
   * ```typescript
   * const room = await dynamicRoomService.createDynamicRoom({
   *   name: 'Coffee Lovers Hangout',
   *   description: 'For coffee enthusiasts in the area',
   *   roomType: HangoutRoomType.INTEREST,
   *   latitude: 40.7128,
   *   longitude: -74.0060,
   *   neighborhoodRadiusKm: 2,
   *   maxParticipants: 8,
   *   hostId: 'system',
   *   tags: ['coffee', 'social'],
   *   activityThreshold: 5,
   *   trendKeywords: ['coffee', 'cafe']
   * });
   * ```
   */
  async createDynamicRoom(params: {
    name: string;
    description: string;
    roomType: HangoutRoomType;
    latitude: number;
    longitude: number;
    neighborhoodRadiusKm: number;
    maxParticipants: number;
    hostId: string;
    tags: string[];
    activityThreshold?: number;
    trendKeywords?: string[];
  }): Promise<HangoutRoom> {
    try {
      logger.info('Creating dynamic room', { 
        name: params.name, 
        latitude: params.latitude, 
        longitude: params.longitude,
        tags: params.tags
      });
      
      // Create the hangout room with dynamic parameters
      const room = await this.hangoutRoomService.createRoom({
        name: params.name,
        description: params.description,
        roomType: params.roomType,
        status: HangoutRoomStatus.ACTIVE, // Dynamic rooms start as active
        latitude: params.latitude,
        longitude: params.longitude,
        neighborhoodRadiusKm: params.neighborhoodRadiusKm,
        maxParticipants: params.maxParticipants,
        currentParticipants: 0,
        hostId: params.hostId,
        eventId: undefined, // No associated event for dynamic rooms
        tags: params.tags,
        scheduledStartTime: undefined, // No schedule for dynamic rooms
        scheduledEndTime: undefined
      });
      
      logger.info('Dynamic room created successfully', { roomId: room.id, name: params.name });
      return room;
    } catch (error) {
      logger.error('Failed to create dynamic room', { error, params });
      throw error;
    }
  }

  /**
   * Evaluates whether to create a dynamic room based on current activity and trends
   * 
   * @param params - Parameters for evaluation
   * @returns True if a room should be created, false otherwise
   * 
   * @example
   * ```typescript
   * const shouldCreate = await dynamicRoomService.shouldCreateDynamicRoom({
   *   latitude: 40.7128,
   *   longitude: -74.0060,
   *   activityLevel: 8,
   *   trendKeywords: ['coffee', 'morning'],
   *   existingRooms: []
   * });
   * ```
   */
  async shouldCreateDynamicRoom(params: {
    latitude: number;
    longitude: number;
    activityLevel: number;
    trendKeywords: string[];
    existingRooms: HangoutRoom[];
  }): Promise<boolean> {
    try {
      logger.info('Evaluating dynamic room creation', {
        latitude: params.latitude,
        longitude: params.longitude,
        activityLevel: params.activityLevel,
        trendKeywords: params.trendKeywords,
        existingRoomCount: params.existingRooms.length
      });
      
      // Criteria for creating a dynamic room:
      // 1. Activity level exceeds threshold (default 5)
      // 2. There are relevant trend keywords
      // 3. No similar rooms already exist in the area
      
      const activityThreshold = 5; // Default threshold
      if (params.activityLevel < activityThreshold) {
        logger.info('Activity level below threshold', { 
          activityLevel: params.activityLevel, 
          threshold: activityThreshold 
        });
        return false;
      }
      
      if (params.trendKeywords.length === 0) {
        logger.info('No trend keywords provided');
        return false;
      }
      
      // Check if similar rooms already exist in the area
      const similarRoomExists = params.existingRooms.some(room => {
        // Check if room tags match trend keywords
        return room.tags.some(tag => 
          params.trendKeywords.some(keyword => 
            tag.toLowerCase().includes(keyword.toLowerCase()) ||
            keyword.toLowerCase().includes(tag.toLowerCase())
          )
        );
      });
      
      if (similarRoomExists) {
        logger.info('Similar room already exists in the area');
        return false;
      }
      
      logger.info('Dynamic room creation criteria met');
      return true;
    } catch (error) {
      logger.error('Failed to evaluate dynamic room creation', { error, params });
      return false;
    }
  }

  /**
   * Get dynamic rooms in a specific area based on activity and trends
   * 
   * @param latitude - The center latitude
   * @param longitude - The center longitude
   * @param radiusInKm - The radius in kilometers
   * @returns Array of dynamic rooms
   * 
   * @example
   * ```typescript
   * const rooms = await dynamicRoomService.getDynamicRoomsByLocation(40.7128, -74.0060, 5);
   * ```
   */
  async getDynamicRoomsByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<HangoutRoom[]> {
    try {
      logger.info('Fetching dynamic rooms by location', { 
        latitude, 
        longitude, 
        radiusInKm 
      });
      
      // Get all rooms in the specified area
      const rooms = await this.hangoutRoomService.getRoomsByLocation(latitude, longitude, radiusInKm);
      
      // Filter for rooms that can be considered "dynamic" 
      // (currently active rooms with trend-related tags)
      const dynamicRooms = rooms.filter(room => 
        room.status === HangoutRoomStatus.ACTIVE && 
        (room.tags.includes('trend') || 
         room.tags.includes('dynamic') || 
         room.tags.includes('pop-up') ||
         room.tags.some(tag => 
           ['coffee', 'morning', 'afternoon', 'evening', 'social', 'community', 'interest'].includes(tag.toLowerCase())
         ))
      );
      
      logger.info('Dynamic rooms fetched successfully', { 
        count: dynamicRooms.length,
        latitude,
        longitude,
        radiusInKm
      });
      
      return dynamicRooms;
    } catch (error) {
      logger.error('Failed to fetch dynamic rooms by location', { error, latitude, longitude, radiusInKm });
      throw error;
    }
  }
}