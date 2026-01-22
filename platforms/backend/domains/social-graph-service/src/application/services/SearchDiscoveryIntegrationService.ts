export interface SearchDiscoveryUser {
  id: string;
  username: string;
  displayName: string;
  bio?: string;
  interests: string[];
  location?: {
    latitude: number;
    longitude: number;
  };
  distance?: number; // Distance from the requesting user in km
  relevanceScore: number;
}

export interface SearchDiscoveryRequest {
  userId?: string; // Optional: ID of the user making the request
  query?: string; // Search query
  filters?: {
    location?: {
      latitude: number;
      longitude: number;
      radiusKm: number;
    };
    interests?: string[];
    excludeUserIds?: string[]; // Users to exclude from results
  };
  limit?: number;
  offset?: number;
}

export interface SearchDiscoveryResponse {
  users: SearchDiscoveryUser[];
  total: number;
  tookMs: number;
}

export interface SearchDiscoveryIntegrationService {
  /**
   * Search for users in the discovery service
   * @param request The search request with filters and query
   * @returns Search results with users and metadata
   */
  searchUsers(request: SearchDiscoveryRequest): Promise<SearchDiscoveryResponse>;

  /**
   * Index a user in the discovery service
   * @param userId The ID of the user to index
   * @param userData The user data to index
   */
  indexUser(userId: string, userData: Partial<SearchDiscoveryUser>): Promise<void>;

  /**
   * Update user location in the discovery service
   * @param userId The ID of the user
   * @param location The user's location
   */
  updateUserLocation(userId: string, location: { latitude: number, longitude: number }): Promise<void>;

  /**
   * Update user interests in the discovery service
   * @param userId The ID of the user
   * @param interests The updated list of interests
   */
  updateUserInterests(userId: string, interests: string[]): Promise<void>;

  /**
   * Remove a user from the discovery service
   * @param userId The ID of the user to remove
   */
  removeUser(userId: string): Promise<void>;

  /**
   * Get trending topics in a location
   * @param location The location to get trends for
   * @param limit Maximum number of trends to return
   * @returns Array of trending topics
   */
  getTrendingTopics(location: { latitude: number, longitude: number, radiusKm: number }, limit?: number): Promise<string[]>;
}

export class SearchDiscoveryIntegrationServiceImpl implements SearchDiscoveryIntegrationService {
  private readonly searchDiscoveryUrl: string;
  private readonly apiKey: string;

  constructor(searchDiscoveryUrl?: string, apiKey?: string) {
    this.searchDiscoveryUrl = searchDiscoveryUrl || process.env.SEARCH_DISCOVERY_SERVICE_URL || 'http://search-discovery-service:3000';
    this.apiKey = apiKey || process.env.SEARCH_DISCOVERY_SERVICE_API_KEY || '';
  }

  async searchUsers(request: SearchDiscoveryRequest): Promise<SearchDiscoveryResponse> {
    // In a real implementation, this would call the search-discovery service API
    // For now, we'll return some sample search results
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 150));
    
    // Generate sample users based on the request
    const sampleUsers: SearchDiscoveryUser[] = [];
    const limit = request.limit || 10;
    
    for (let i = 0; i < limit; i++) {
      sampleUsers.push({
        id: `user_${Date.now()}_${i}`,
        username: `user${i}_${Math.floor(Math.random() * 1000)}`,
        displayName: `User ${i}`,
        bio: `Sample user ${i} interested in networking and professional development`,
        interests: request.filters?.interests || ['technology', 'innovation', 'networking'],
        location: request.filters?.location ? {
          latitude: request.filters.location.latitude + (Math.random() - 0.5) * 0.01, // Small variation
          longitude: request.filters.location.longitude + (Math.random() - 0.5) * 0.01
        } : undefined,
        distance: request.filters?.location ? Math.random() * request.filters.location.radiusKm : undefined,
        relevanceScore: 1 - (i * 0.1) // Decreasing relevance
      });
    }
    
    return {
      users: sampleUsers,
      total: sampleUsers.length,
      tookMs: 120
    };
  }

  async indexUser(userId: string, userData: Partial<SearchDiscoveryUser>): Promise<void> {
    // In a real implementation, this would index the user in the search-discovery service
    // For now, we'll just log it
    
    console.log(`Indexing user in search-discovery service:`, {
      userId,
      userData,
      timestamp: new Date().toISOString()
    });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  async updateUserLocation(userId: string, location: { latitude: number, longitude: number }): Promise<void> {
    // In a real implementation, this would update the user's location in the search-discovery service
    // For now, we'll just log it
    
    console.log(`Updating user location in search-discovery service:`, {
      userId,
      location,
      timestamp: new Date().toISOString()
    });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  async updateUserInterests(userId: string, interests: string[]): Promise<void> {
    // In a real implementation, this would update the user's interests in the search-discovery service
    // For now, we'll just log it
    
    console.log(`Updating user interests in search-discovery service:`, {
      userId,
      interests,
      timestamp: new Date().toISOString()
    });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  async removeUser(userId: string): Promise<void> {
    // In a real implementation, this would remove the user from the search-discovery service
    // For now, we'll just log it
    
    console.log(`Removing user from search-discovery service:`, {
      userId,
      timestamp: new Date().toISOString()
    });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  async getTrendingTopics(location: { latitude: number, longitude: number, radiusKm: number }, limit: number = 10): Promise<string[]> {
    // In a real implementation, this would fetch trending topics from the search-discovery service
    // For now, we'll return some sample trending topics
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return [
      'Tech Networking',
      'Professional Development',
      'Innovation Meetups',
      'Industry Trends',
      'Career Growth',
      'Remote Work Opportunities',
      'Sustainable Business Practices',
      'Leadership Development',
      'Entrepreneurship',
      'Digital Transformation'
    ].slice(0, limit);
  }
}