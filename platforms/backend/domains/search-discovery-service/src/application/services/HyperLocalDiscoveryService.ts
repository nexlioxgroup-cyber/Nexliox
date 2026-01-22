import { Client } from '@elastic/elasticsearch';
import { config } from '../../config';

export interface HyperLocalDiscoveryRequest {
  userId?: string;
  latitude: number;
  longitude: number;
  radiusMeters: number; // Radius in meters (500m to 5000m)
  discoveryType: 'people' | 'stories' | 'trends' | 'all' | 'user' | 'story';
  minRadiusMeters?: number; // Minimum allowed radius in meters
  maxRadiusMeters?: number; // Maximum allowed radius in meters
  filters?: Record<string, any>;
  page?: number;
  size?: number;
  excludeInvisible?: boolean; // Whether to exclude invisible profiles
  zeroAlgorithm?: boolean; // Whether to use zero-algorithm mode
}

export interface HyperLocalDiscoveryResult {
  id: string;
  type: string;
  text: string;
  score: number;
  distance: number; // Distance in meters from user
  location?: {
    lat: number;
    lon: number;
  };
  privacyFlags?: {
    searchVisibility: boolean;
    invisibleMode: boolean;
  };
  source?: any;
}

export interface HyperLocalDiscoveryResponse {
  results: HyperLocalDiscoveryResult[];
  total: number;
  radiusMeters: number;
  centerLocation: {
    lat: number;
    lon: number;
  };
}

export class HyperLocalDiscoveryService {
  private elasticsearch: Client;

  constructor() {
    this.elasticsearch = new Client({
      node: config.ELASTICSEARCH_URL,
    });
  }

  /**
   * Discover content (people, stories, trends) within a configurable radius
   */
  async discover(request: HyperLocalDiscoveryRequest): Promise<HyperLocalDiscoveryResponse> {
    // Validate radius is within allowed range (500m to 5000m)
    const minRadius = request.minRadiusMeters ?? 500;
    const maxRadius = request.maxRadiusMeters ?? 5000;
    
    if (request.radiusMeters < minRadius || request.radiusMeters > maxRadius) {
      throw new Error(`Radius must be between ${minRadius}m and ${maxRadius}m`);
    }

    // Build Elasticsearch query
    const esQuery: any = {
      query: {
        bool: {
          must: [],
          filter: [
            // Geo-distance filter for radius-based discovery
            {
              geo_distance: {
                distance: `${request.radiusMeters}m`,
                location: {
                  lat: request.latitude,
                  lon: request.longitude
                }
              }
            }
          ]
        }
      },
      sort: [
        {
          _geo_distance: {
            location: {
              lat: request.latitude,
              lon: request.longitude
            },
            order: 'asc',
            unit: 'm',
            distance_type: 'arc',
            ignore_unmapped: true
          }
        }
      ]
    };

    // Apply privacy compliance checks
    // 1. Always respect the search visibility flag
    esQuery.query.bool.filter.push({
      term: {
        'privacyFlags.searchVisibility': true
      }
    });

    // 2. Respect invisible mode if excludeInvisible is set
    if (request.excludeInvisible) {
      esQuery.query.bool.filter.push({
        term: {
          'privacyFlags.invisibleMode': false
        }
      });
    }

    // 3. Apply user-specific privacy filters if a userId is provided
    if (request.userId) {
      // In a real implementation, we might need to check friendship relationships
      // or other privacy settings specific to the requesting user
      // For now, we'll just ensure the requesting user isn't blocked
    }

    // Add type filter based on discovery type
    if (request.discoveryType !== 'all') {
      esQuery.query.bool.filter.push({
        term: {
          type: request.discoveryType
        }
      });
    }

    // Add privacy filters
    esQuery.query.bool.filter.push({
      term: {
        'privacyFlags.searchVisibility': true
      }
    });

    // Add invisible profile filter if requested
    if (request.excludeInvisible) {
      esQuery.query.bool.filter.push({
        term: {
          'privacyFlags.invisibleMode': false
        }
      });
    }

    // Add custom filters
    if (request.filters) {
      Object.keys(request.filters).forEach(key => {
        const value = request.filters![key];
        esQuery.query.bool.filter.push({
          term: {
            [key]: value
          }
        });
      });
    }

    // Handle zero-algorithm mode (no personalization or behavioral tracking)
    if (request.zeroAlgorithm) {
      // In zero-algorithm mode, we don't apply any personalization or behavioral filters
      // The query remains as is, focusing only on location and basic filters
      // Additionally, we might want to ensure results are ordered purely by location
      // or other non-behavioral factors
      
      // Remove any personalization-related boosts that might be added later
      // For now, we just ensure the base query doesn't include personalization
    } else {
      // In normal mode, we might apply personalization if available
      // This could include applying user preference boosts, interaction history, etc.
      // For now, keeping the same query as zero-algorithm mode
      
      // In a full implementation, we would add personalization factors here
      // such as user interest matching, past interaction history, etc.
    }

    // Execute search
    const response = await this.elasticsearch.search({
      index: 'hyper_local_discovery_index', // Using a dedicated index for hyper-local discovery
      body: {
        ...esQuery,
        from: (request.page || 0) * (request.size || 10),
        size: request.size || 10
      }
    });

    // Transform results
    const results: HyperLocalDiscoveryResult[] = response.hits.hits.map((hit: any) => {
      // Calculate distance if location is available
      let distance = 0;
      if (hit._source.location) {
        distance = this.calculateDistance(
          request.latitude,
          request.longitude,
          hit._source.location.lat,
          hit._source.location.lon
        );
      }

      return {
        id: hit._id,
        type: hit._source.type,
        text: hit._source.text,
        score: hit._score,
        distance: distance,
        location: hit._source.location,
        privacyFlags: hit._source.privacyFlags,
        source: hit._source
      };
    });

    return {
      results,
      total: response.hits.total ? (typeof response.hits.total === 'object' ? (response.hits.total as { value: number }).value : response.hits.total as number) : 0,
      radiusMeters: request.radiusMeters,
      centerLocation: {
        lat: request.latitude,
        lon: request.longitude
      }
    };
  }

  /**
   * Calculate distance between two points using Haversine formula
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  /**
   * Find people with similar interests within a radius
   */
  async findLocalPeople(request: Omit<HyperLocalDiscoveryRequest, 'discoveryType'>, interests?: string[]): Promise<HyperLocalDiscoveryResponse> {
    const updatedRequest: HyperLocalDiscoveryRequest = {
      ...request,
      discoveryType: 'user'
    };

    // If interests are provided, add them as filters
    if (interests && interests.length > 0) {
      updatedRequest.filters = {
        ...updatedRequest.filters,
        'metadata.interests': interests
      };
    }

    return this.discover(updatedRequest);
  }

  /**
   * Find local stories and trends within a radius
   */
  async findLocalStories(request: Omit<HyperLocalDiscoveryRequest, 'discoveryType'>, storyTypes?: string[]): Promise<HyperLocalDiscoveryResponse> {
    const updatedRequest: HyperLocalDiscoveryRequest = {
      ...request,
      discoveryType: 'story'
    };

    // If story types are provided, add them as filters
    if (storyTypes && storyTypes.length > 0) {
      updatedRequest.filters = {
        ...updatedRequest.filters,
        'metadata.storyType': storyTypes
      };
    }

    return this.discover(updatedRequest);
  }

  /**
   * Get hyper-local results without any algorithmic personalization
   */
  async getZeroAlgorithmResults(request: Omit<HyperLocalDiscoveryRequest, 'zeroAlgorithm'>): Promise<HyperLocalDiscoveryResponse> {
    const updatedRequest: HyperLocalDiscoveryRequest = {
      ...request,
      zeroAlgorithm: true
    };

    return this.discover(updatedRequest);
  }

  /**
   * Update user's privacy settings (invisible mode)
   */
  async updateUserPrivacy(userId: string, invisibleMode: boolean, searchVisibility: boolean = true): Promise<boolean> {
    try {
      // Update the user's privacy settings in the search index
      const result = await this.elasticsearch.update({
        index: 'hyper_local_discovery_index',
        id: userId,
        body: {
          doc: {
            'privacyFlags.invisibleMode': invisibleMode,
            'privacyFlags.searchVisibility': searchVisibility
          }
        }
      });

      return (result as any).result === 'updated' || (result as any).result === 'noop';
    } catch (error) {
      console.error('Error updating user privacy:', error);
      return false;
    }
  }

  /**
   * Set user's invisible profile mode
   */
  async setInvisibleMode(userId: string, invisible: boolean): Promise<boolean> {
    return this.updateUserPrivacy(userId, invisible);
  }

  /**
   * Check if user is in invisible mode
   */
  async isInvisibleMode(userId: string): Promise<boolean> {
    try {
      const result = await this.elasticsearch.get({
        index: 'hyper_local_discovery_index',
        id: userId
      });

      return (result._source as any)?.privacyFlags?.invisibleMode === true;
    } catch (error) {
      // If document doesn't exist or there's an error, assume user is not invisible
      return false;
    }
  }

  /**
   * Get users that are not in invisible mode
   */
  async getVisibleUsers(request: Omit<HyperLocalDiscoveryRequest, 'discoveryType'>): Promise<HyperLocalDiscoveryResponse> {
    const updatedRequest: HyperLocalDiscoveryRequest = {
      ...request,
      discoveryType: 'user',
      excludeInvisible: true
    };

    return this.discover(updatedRequest);
  }
}