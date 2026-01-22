import { SocialGraphEvent } from '../../infrastructure/eventbus/KafkaEventPublisher';

export interface Location {
  latitude: number;
  longitude: number;
}

export interface UserLocation {
  userId: string;
  location: Location;
  interests?: string[];
  lastUpdated: Date;
}

export interface LocationDiscoveryService {
  /**
   * Find users within a specified radius
   * @param centerLocation The center location to search from
   * @param radiusKm The radius in kilometers
   * @param interests Optional interests to match
   * @param limit Maximum number of users to return
   * @returns Array of user IDs within the specified radius
   */
  findNearbyUsers(
    centerLocation: Location, 
    radiusKm: number, 
    interests?: string[], 
    limit?: number
  ): Promise<string[]>;

  /**
   * Update a user's location in the system
   * @param userId The ID of the user
   * @param location The user's current location
   * @param interests Optional interests to associate with the location update
   */
  updateUserLocation(userId: string, location: Location, interests?: string[]): Promise<void>;

  /**
   * Get a user's last known location
   * @param userId The ID of the user
   * @returns The user's location or null if not found
   */
  getUserLocation(userId: string): Promise<Location | null>;

  /**
   * Calculate the distance between two locations in kilometers
   * @param loc1 First location
   * @param loc2 Second location
   * @returns Distance in kilometers
   */
  calculateDistance(loc1: Location, loc2: Location): number;
}

export class LocationDiscoveryServiceImpl implements LocationDiscoveryService {
  private userLocations: Map<string, UserLocation> = new Map();

  async findNearbyUsers(
    centerLocation: Location, 
    radiusKm: number, 
    interests?: string[], 
    limit: number = 20
  ): Promise<string[]> {
    const nearbyUsers: { userId: string; distance: number }[] = [];

    for (const [userId, userLocation] of this.userLocations.entries()) {
      const distance = this.calculateDistance(centerLocation, userLocation.location);
      
      // Check if user is within radius
      if (distance <= radiusKm) {
        // If interests are specified, check if there's a match
        if (interests && interests.length > 0) {
          const userInterests = userLocation.interests || [];
          const hasMatchingInterest = interests.some(interest => 
            userInterests.includes(interest)
          );
          
          if (hasMatchingInterest) {
            nearbyUsers.push({ userId, distance });
          }
        } else {
          // If no interests specified, just check radius
          nearbyUsers.push({ userId, distance });
        }
      }
    }

    // Sort by distance and return up to the limit
    return nearbyUsers
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limit)
      .map(user => user.userId);
  }

  async updateUserLocation(userId: string, location: Location, interests?: string[]): Promise<void> {
    this.userLocations.set(userId, {
      userId,
      location,
      interests,
      lastUpdated: new Date()
    });
  }

  async getUserLocation(userId: string): Promise<Location | null> {
    const userLocation = this.userLocations.get(userId);
    return userLocation ? userLocation.location : null;
  }

  calculateDistance(loc1: Location, loc2: Location): number {
    // Haversine formula to calculate distance between two points on Earth
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(loc2.latitude - loc1.latitude);
    const dLon = this.toRadians(loc2.longitude - loc1.longitude);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(loc1.latitude)) * 
      Math.cos(this.toRadians(loc2.latitude)) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}