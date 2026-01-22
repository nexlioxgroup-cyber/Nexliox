import { HangoutRoom, HangoutRoomStatus, HangoutRoomType } from '../../domain/models/HangoutRoom';

export interface DynamicRoomService {
  /**
   * Creates a dynamic room based on user activity and local trends
   * 
   * @param params - Parameters for creating the dynamic room
   * @returns The created dynamic room
   */
  createDynamicRoom(params: {
    name: string;
    description: string;
    roomType: HangoutRoomType;
    latitude: number;
    longitude: number;
    neighborhoodRadiusKm: number;
    maxParticipants: number;
    hostId: string;
    tags: string[];
    activityThreshold?: number; // Minimum activity level to trigger room creation
    trendKeywords?: string[]; // Keywords related to local trends
  }): Promise<HangoutRoom>;
  
  /**
   * Evaluates whether to create a dynamic room based on current activity and trends
   * 
   * @param params - Parameters for evaluation
   * @returns True if a room should be created, false otherwise
   */
  shouldCreateDynamicRoom(params: {
    latitude: number;
    longitude: number;
    activityLevel: number;
    trendKeywords: string[];
    existingRooms: HangoutRoom[];
  }): Promise<boolean>;
  
  /**
   * Get dynamic rooms in a specific area based on activity and trends
   * 
   * @param latitude - The center latitude
   * @param longitude - The center longitude
   * @param radiusInKm - The radius in kilometers
   * @returns Array of dynamic rooms
   */
  getDynamicRoomsByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<HangoutRoom[]>;
}