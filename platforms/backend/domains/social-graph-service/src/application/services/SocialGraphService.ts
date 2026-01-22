import { Edge } from '../../domain/models/Edge';
import { FollowRequest } from '../../domain/models/FollowRequest';
import { Counter } from '../../domain/models/Counter';

// Type definitions for new features
export interface LocalTrend {
  id: string;
  title: string;
  description: string;
  location: {
    latitude: number;
    longitude: number;
  };
  radiusKm: number;
  engagementCount: number;
  createdAt: Date;
  metadata?: Record<string, any>;
}

export interface ConversationStarter {
  id: string;
  text: string;
  category: string;
  relevanceScore: number;
  createdAt: Date;
}

export interface MeetupSuggestion {
  id: string;
  title: string;
  description: string;
  location: {
    latitude: number;
    longitude: number;
    name: string;
  };
  timeSuggestion: Date;
  category: string;
  participants: string[];
  maxParticipants: number;
  relevanceScore: number;
  createdAt: Date;
  metadata?: Record<string, any>;
}

export interface ActivityPrompt {
  id: string;
  title: string;
  description: string;
  category: string;
  suggestedTime: string;
  duration: string;
  relevanceScore: number;
  createdAt: Date;
  metadata?: Record<string, any>;
}

/**
 * Service interface for social graph operations.
 * Provides methods for managing user relationships, follow requests, and social graph queries.
 */
export interface SocialGraphService {
  // Follow/unfollow operations
  /**
   * Follow a user.
   * @param fromUserId - The ID of the user who wants to follow
   * @param toUserId - The ID of the user to follow
   * @returns The created edge
   */
  followUser(fromUserId: string, toUserId: string): Promise<Edge>;
  
  /**
   * Unfollow a user.
   * @param fromUserId - The ID of the user who wants to unfollow
   * @param toUserId - The ID of the user to unfollow
   */
  unfollowUser(fromUserId: string, toUserId: string): Promise<void>;
  
  // Block/unblock operations
  /**
   * Block a user.
   * @param fromUserId - The ID of the user who wants to block
   * @param toUserId - The ID of the user to block
   * @returns The created edge
   */
  blockUser(fromUserId: string, toUserId: string): Promise<Edge>;
  
  /**
   * Unblock a user.
   * @param fromUserId - The ID of the user who wants to unblock
   * @param toUserId - The ID of the user to unblock
   */
  unblockUser(fromUserId: string, toUserId: string): Promise<void>;
  
  // Mute/unmute operations
  /**
   * Mute a user.
   * @param fromUserId - The ID of the user who wants to mute
   * @param toUserId - The ID of the user to mute
   * @returns The created edge
   */
  muteUser(fromUserId: string, toUserId: string): Promise<Edge>;
  
  /**
   * Unmute a user.
   * @param fromUserId - The ID of the user who wants to unmute
   * @param toUserId - The ID of the user to unmute
   */
  unmuteUser(fromUserId: string, toUserId: string): Promise<void>;
  
  // Follow request operations
  /**
   * Create a follow request.
   * @param fromUserId - The ID of the user who wants to follow
   * @param toUserId - The ID of the user to follow
   * @returns The created follow request
   */
  createFollowRequest(fromUserId: string, toUserId: string): Promise<FollowRequest>;
  
  /**
   * Accept a follow request.
   * @param requestId - The ID of the follow request to accept
   * @returns The created edge
   */
  acceptFollowRequest(requestId: string): Promise<Edge>;
  
  /**
   * Reject a follow request.
   * @param requestId - The ID of the follow request to reject
   */
  rejectFollowRequest(requestId: string): Promise<void>;
  
  // Query operations
  /**
   * Get followers for a user.
   * @param userId - The ID of the user
   * @param limit - The maximum number of followers to return
   * @param offset - The offset for pagination
   * @returns Array of edges representing followers
   */
  getFollowers(userId: string, limit: number, offset: number): Promise<Edge[]>;
  
  /**
   * Get users that a user is following.
   * @param userId - The ID of the user
   * @param limit - The maximum number of following to return
   * @param offset - The offset for pagination
   * @returns Array of edges representing following
   */
  getFollowing(userId: string, limit: number, offset: number): Promise<Edge[]>;
  
  /**
   * Get mutual connections for a user.
   * @param userId - The ID of the user
   * @param limit - The maximum number of mutuals to return
   * @param offset - The offset for pagination
   * @returns Array of edges representing mutual connections
   */
  getMutuals(userId: string, limit: number, offset: number): Promise<Edge[]>;
  
  /**
   * Get follow suggestions for a user.
   * @param userId - The ID of the user
   * @param limit - The maximum number of suggestions to return
   * @returns Array of user IDs representing suggestions
   */
  getSuggestions(userId: string, limit: number): Promise<string[]>;
  
  /**
   * Get follow requests for a user.
   * @param userId - The ID of the user
   * @param limit - The maximum number of follow requests to return
   * @param offset - The offset for pagination
   * @returns Array of follow requests
   */
  getFollowRequests(userId: string, limit: number, offset: number): Promise<FollowRequest[]>;
  
  // Counter operations
  /**
   * Get counter statistics for a user.
   * @param userId - The ID of the user
   * @returns The counter statistics or null if not found
   */
  getCounter(userId: string): Promise<Counter | null>;
  
  // Check operations
  /**
   * Check if a user is following another user.
   * @param fromUserId - The ID of the user who might be following
   * @param toUserId - The ID of the user who might be followed
   * @returns True if following, false otherwise
   */
  isFollowing(fromUserId: string, toUserId: string): Promise<boolean>;
  
  /**
   * Check if a user is blocked by another user.
   * @param fromUserId - The ID of the user who might be blocking
   * @param toUserId - The ID of the user who might be blocked
   * @returns True if blocked, false otherwise
   */
  isBlocked(fromUserId: string, toUserId: string): Promise<boolean>;
  
  /**
   * Check if a user is muted by another user.
   * @param fromUserId - The ID of the user who might be muting
   * @param toUserId - The ID of the user who might be muted
   * @returns True if muted, false otherwise
   */
  isMuted(fromUserId: string, toUserId: string): Promise<boolean>;
  
  // Cache operations
  /**
   * Refresh the neighbor cache for a user.
   * @param userId - The ID of the user
   */
  refreshNeighborCache(userId: string): Promise<void>;
  
  // Celebrity protection operations
  /**
   * Check if a user is a celebrity (has many followers).
   * @param userId - The ID of the user
   * @returns True if celebrity, false otherwise
   */
  isCelebrity(userId: string): Promise<boolean>;
  
  // Follow farm detection operations
  /**
   * Check if a user is a follow farmer (suspicious follow behavior).
   * @param userId - The ID of the user
   * @returns True if follow farmer, false otherwise
   */
  isFollowFarmer(userId: string): Promise<boolean>;

  // ProLink networking features
  /**
   * Create a professional networking connection between users.
   * @param fromUserId - The ID of the user initiating the connection
   * @param toUserId - The ID of the user to connect with
   * @param connectionType - The type of professional connection (e.g., colleague, mentor, mentee)
   * @param metadata - Additional information about the connection
   * @returns The created professional connection edge
   */
  createProfessionalConnection(fromUserId: string, toUserId: string, connectionType: string, metadata?: Record<string, any>): Promise<Edge>;

  /**
   * Remove a professional networking connection between users.
   * @param fromUserId - The ID of the user initiating the disconnection
   * @param toUserId - The ID of the user to disconnect from
   * @param connectionType - The type of professional connection to remove
   */
  removeProfessionalConnection(fromUserId: string, toUserId: string, connectionType: string): Promise<void>;

  // Local discovery features
  /**
   * Find users within a configurable radius based on location and interests.
   * @param userId - The ID of the user making the request
   * @param latitude - The latitude of the user's location
   * @param longitude - The longitude of the user's location
   * @param radiusKm - The search radius in kilometers
   * @param interests - Optional array of interests to match
   * @param limit - The maximum number of users to return
   * @returns Array of user IDs within the specified radius
   */
  findLocalUsers(userId: string, latitude: number, longitude: number, radiusKm: number, interests?: string[], limit?: number): Promise<string[]>;

  /**
   * Get local stories and trends for a specific location.
   * @param latitude - The latitude of the location
   * @param longitude - The longitude of the location
   * @param radiusKm - The radius in kilometers to consider for local trends
   * @param limit - The maximum number of stories/trends to return
   * @returns Array of local stories and trends
   */
  getLocalStoriesAndTrends(latitude: number, longitude: number, radiusKm: number, limit?: number): Promise<LocalTrend[]>;

  // AI-powered features
  /**
   * Get AI-generated conversation starters for a user and their connection.
   * @param fromUserId - The ID of the user initiating the conversation
   * @param toUserId - The ID of the user to connect with
   * @returns Array of conversation starter suggestions
   */
  getConversationStarters(fromUserId: string, toUserId: string): Promise<ConversationStarter[]>;

  /**
   * Get AI-generated meetup suggestions for users.
   * @param userId - The ID of the user requesting suggestions
   * @param location - Optional location to base suggestions on
   * @param interests - Optional array of interests to match
   * @returns Array of meetup suggestions
   */
  getMeetupSuggestions(userId: string, location?: { latitude: number, longitude: number }, interests?: string[]): Promise<MeetupSuggestion[]>;

  /**
   * Get AI-generated shared activity prompts for users.
   * @param fromUserId - The ID of the user initiating the activity
   * @param toUserId - The ID of the user to engage with
   * @returns Array of shared activity prompts
   */
  getSharedActivityPrompts(fromUserId: string, toUserId: string): Promise<ActivityPrompt[]>;
}