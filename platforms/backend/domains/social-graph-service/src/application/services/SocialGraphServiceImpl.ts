import { SocialGraphService, LocalTrend, ConversationStarter, MeetupSuggestion, ActivityPrompt } from './SocialGraphService';
import { Edge } from '../../domain/models/Edge';
import { FollowRequest } from '../../domain/models/FollowRequest';
import { Counter } from '../../domain/models/Counter';
import { EdgeRepository } from '../../domain/repositories/EdgeRepository';
import { FollowRequestRepository } from '../../domain/repositories/FollowRequestRepository';
import { CounterRepository } from '../../domain/repositories/CounterRepository';
import { EdgeAuditRepository } from '../../domain/repositories/EdgeAuditRepository';
import { NeighborCacheRepository } from '../../infrastructure/repositories/RedisNeighborCacheRepository';
import { KafkaEventPublisher, SocialGraphEvent } from '../../infrastructure/eventbus/KafkaEventPublisher';
import { FollowFarmDetectionService } from './FollowFarmDetectionService';
import { CelebrityProtectionService } from './CelebrityProtectionService';
import { LocationDiscoveryService, Location } from './LocationDiscoveryService';
import { TrendAnalysisService } from './TrendAnalysisService';
import { AIConversationService } from './AIConversationService';
import { AIMeetupService } from './AIMeetupService';
import { AIActivityService } from './AIActivityService';
import { RecommendationIntegrationService } from './RecommendationIntegrationService';
import { SearchDiscoveryIntegrationService } from './SearchDiscoveryIntegrationService';
import { AIGatewayIntegrationService } from './AIGatewayIntegrationService';
import { v4 as uuidv4 } from 'uuid';

/**
 * Implementation of the Social Graph Service.
 * 
 * This service handles all social graph operations including:
 * - Follow/unfollow relationships
 * - Block/unblock relationships
 * - Mute/unmute relationships
 * - Follow requests for private accounts
 * - Social graph queries (followers, following, mutuals, suggestions)
 * - Counter management (followers count, following count, blocked count)
 * 
 * The service also integrates with:
 * - Redis for neighbor caching to improve suggestion performance
 * - Kafka for event publishing to other services
 * - Follow farm detection to prevent abusive behavior
 * - Celebrity account protection for high-profile users
 */
/**
 * Implementation of the Social Graph Service.
 * 
 * This service handles all social graph operations including:
 * - Follow/unfollow relationships
 * - Block/unblock relationships
 * - Mute/unmute relationships
 * - Follow requests for private accounts
 * - Social graph queries (followers, following, mutuals, suggestions)
 * - Counter management (followers count, following count, blocked count)
 * 
 * The service also integrates with:
 * - Redis for neighbor caching to improve suggestion performance
 * - Kafka for event publishing to other services
 * - Follow farm detection to prevent abusive behavior
 * - Celebrity account protection for high-profile users
 * 
 * Key Features:
 * 1. Relationship Management: Complete CRUD operations for follow, block, and mute relationships
 * 2. Privacy Controls: Support for private accounts with follow requests
 * 3. Performance Optimization: Redis caching for neighbor relationships and suggestions
 * 4. Event Streaming: Real-time event publishing to Kafka for integration with other services
 * 5. Abuse Prevention: Follow farm detection and celebrity account protection
 * 6. Analytics: Comprehensive audit logging and counter management
 * 7. Intelligent Suggestions: Advanced algorithms for personalized user recommendations
 */
export class SocialGraphServiceImpl implements SocialGraphService {
  /**
   * Creates a new SocialGraphServiceImpl.
   * 
   * @param edgeRepository - Repository for managing social graph edges
   * @param followRequestRepository - Repository for managing follow requests
   * @param counterRepository - Repository for managing social counters
   * @param edgeAuditRepository - Repository for managing audit logs
   * @param followFarmDetectionService - Service for detecting follow farm behavior
   * @param celebrityProtectionService - Service for protecting celebrity accounts
   * @param neighborCacheRepository - Optional repository for neighbor caching
   * @param kafkaEventPublisher - Optional publisher for Kafka events
   * 
   * @example
   * ```typescript
   * const service = new SocialGraphServiceImpl(
   *   edgeRepo,
   *   followReqRepo,
   *   counterRepo,
   *   auditRepo,
   *   followFarmService,
   *   celebrityService,
   *   neighborCacheRepo,
   *   kafkaPublisher
   * );
   * ```
   */
  constructor(
    private edgeRepository: EdgeRepository,
    private followRequestRepository: FollowRequestRepository,
    private counterRepository: CounterRepository,
    private edgeAuditRepository: EdgeAuditRepository,
    private followFarmDetectionService: FollowFarmDetectionService,
    private celebrityProtectionService: CelebrityProtectionService,
    private neighborCacheRepository?: NeighborCacheRepository,
    private kafkaEventPublisher?: KafkaEventPublisher,
    private locationDiscoveryService?: LocationDiscoveryService,
    private trendAnalysisService?: TrendAnalysisService,
    private aiConversationService?: AIConversationService,
    private aiMeetupService?: AIMeetupService,
    private aiActivityService?: AIActivityService,
    private recommendationIntegrationService?: RecommendationIntegrationService,
    private searchDiscoveryIntegrationService?: SearchDiscoveryIntegrationService,
    private aiGatewayIntegrationService?: AIGatewayIntegrationService
  ) {}

  /**
   * Creates a follow relationship between two users.
   * 
   * This method implements the core follow functionality with the following features:
   * - Validates input parameters
   * - Prevents self-following
   * - Checks for existing follow relationships
   * - Prevents following users who have blocked the requester
   * - Updates social counters
   * - Logs audit events
   * - Publishes Kafka events
   * - Updates neighbor cache for improved suggestions
   * - Implements celebrity account protection
   * - Implements follow farm detection
   * 
   * @param fromUserId - The ID of the user initiating the follow
   * @param toUserId - The ID of the user being followed
   * @returns The created Edge representing the follow relationship
   * @throws Error if validation fails or if the operation is not allowed
   */
  async followUser(fromUserId: string, toUserId: string): Promise<Edge> {
    // Validate inputs
    if (!fromUserId || !toUserId) {
      throw new Error('User IDs are required');
    }

    if (fromUserId === toUserId) {
      throw new Error('Cannot follow yourself');
    }

    // Check if already following
    const existingEdge = await this.edgeRepository.findByUsers(fromUserId, toUserId);
    if (existingEdge && existingEdge.type === 'follow') {
      return existingEdge;
    }

    // Check if blocked (cannot follow if blocked)
    const blockedEdge = await this.edgeRepository.findByUsers(toUserId, fromUserId);
    if (blockedEdge && blockedEdge.type === 'block') {
      throw new Error('Cannot follow a user who has blocked you');
    }

    // Check if target user is a celebrity and requires verification
    const isTargetCelebrity = await this.isCelebrity(toUserId);
    if (isTargetCelebrity) {
      // For celebrities, check if additional verification is required
      const requiresVerification = await this.celebrityProtectionService.requiresVerification(toUserId);
      if (requiresVerification) {
        // In a real implementation, we might implement additional verification steps
        // For now, we'll just log that a celebrity account is being followed
        console.log(`User ${fromUserId} is following celebrity ${toUserId}`);
      }
      
      // Check if the celebrity account is being throttled
      const protectionResult = await this.celebrityProtectionService.checkCelebrityProtection(toUserId);
      if (protectionResult.isThrottled) {
        throw new Error(`Cannot follow celebrity account ${toUserId}. Rate limit exceeded. Try again later.`);
      }
      
      // Record this follow attempt for rate limiting
      await this.celebrityProtectionService.recordFollowAttempt(toUserId);
    }

    // Check if the user is a follow farmer and should be throttled
    const isFollowFarmer = await this.isFollowFarmer(fromUserId);
    if (isFollowFarmer) {
      // For follow farmers, implement throttling
      const shouldThrottle = await this.followFarmDetectionService.shouldThrottleUser(fromUserId);
      if (shouldThrottle) {
        throw new Error('Follow limit exceeded. Please try again later.');
      }
      
      // Record this follow attempt for rate limiting
      await this.followFarmDetectionService.recordFollowAttempt(fromUserId);
    }

    // Create the follow edge
    const edge = await this.edgeRepository.create({
      fromUserId,
      toUserId,
      type: 'follow',
      metadata: {}
    });

    // Update counters
    const followingCounter = await this.counterRepository.incrementFollowing(fromUserId);
    const followersCounter = await this.counterRepository.incrementFollowers(toUserId);

    // Publish counter update events
    await this.publishEvent({
      eventType: 'counter_updated',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {
        action: 'follow',
        followersCount: followersCounter.followersCount,
        followingCount: followingCounter.followingCount
      }
    });

    // Publish engagement event for recommendation services
    await this.publishRecommendationEvent({
      eventType: 'user_engagement',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {}
    }, {
      action: 'follow',
      engagementScore: 1.0,
      relationshipStrength: 'new_follow'
    });

    // Log audit
    await this.edgeAuditRepository.create({
      fromUserId,
      toUserId,
      action: 'follow',
      metadata: {}
    });

    // Update neighbor cache if available
    if (this.neighborCacheRepository) {
      try {
        // Refresh cache for both users
        await this.refreshNeighborCache(fromUserId);
        await this.refreshNeighborCache(toUserId);
      } catch (error) {
        console.warn('Failed to update neighbor cache after follow', error);
      }
    }

    // Publish event for feed services with additional context
    await this.publishFeedEvent({
      eventType: 'follow',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {}
    }, {
      action: 'follow',
      relationshipType: 'follow',
      context: 'user_interaction'
    });

    return edge;
  }

  /**
   * Removes a follow relationship between two users.
   * 
   * This method removes an existing follow relationship with the following features:
   * - Validates input parameters
   * - Checks for existing follow relationships
   * - Updates social counters
   * - Logs audit events
   * - Publishes Kafka events
   * - Updates neighbor cache for improved suggestions
   * 
   * @param fromUserId - The ID of the user initiating the unfollow
   * @param toUserId - The ID of the user being unfollowed
   * @throws Error if validation fails or if no follow relationship exists
   * 
   * @example
   * ```typescript
   * await service.unfollowUser('user123', 'target456');
   * ```
   */
  async unfollowUser(fromUserId: string, toUserId: string): Promise<void> {
    // Validate inputs
    if (!fromUserId || !toUserId) {
      throw new Error('User IDs are required');
    }

    // Find the edge
    const edge = await this.edgeRepository.findByUsers(fromUserId, toUserId);
    if (!edge || edge.type !== 'follow') {
      throw new Error('Not following this user');
    }

    // Delete the edge
    await this.edgeRepository.delete(edge.id);

    // Update counters
    const followingCounter = await this.counterRepository.decrementFollowing(fromUserId);
    const followersCounter = await this.counterRepository.decrementFollowers(toUserId);

    // Publish counter update events
    await this.publishEvent({
      eventType: 'counter_updated',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {
        action: 'unfollow',
        followersCount: followersCounter.followersCount,
        followingCount: followingCounter.followingCount
      }
    });

    // Publish engagement event for recommendation services
    await this.publishRecommendationEvent({
      eventType: 'user_engagement',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {}
    }, {
      action: 'unfollow',
      engagementScore: -0.5,
      relationshipStrength: 'lost_follow'
    });

    // Log audit
    await this.edgeAuditRepository.create({
      fromUserId,
      toUserId,
      action: 'unfollow',
      metadata: {}
    });

    // Update neighbor cache if available
    if (this.neighborCacheRepository) {
      try {
        // Refresh cache for both users
        await this.refreshNeighborCache(fromUserId);
        await this.refreshNeighborCache(toUserId);
      } catch (error) {
        console.warn('Failed to update neighbor cache after unfollow', error);
      }
    }

    // Publish event for feed services with additional context
    await this.publishFeedEvent({
      eventType: 'unfollow',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {}
    }, {
      action: 'unfollow',
      relationshipType: 'follow',
      context: 'user_interaction'
    });
  }

  /**
   * Creates a block relationship between two users.
   * 
   * This method implements blocking functionality with the following features:
   * - Validates input parameters
   * - Prevents self-blocking
   * - Removes existing follow relationships in both directions
   * - Creates block edge
   * - Updates social counters
   * - Logs audit events
   * - Publishes Kafka events
   * 
   * Blocking automatically removes any existing follow relationships between
   * the users in both directions to ensure complete isolation.
   * 
   * @param fromUserId - The ID of the user initiating the block
   * @param toUserId - The ID of the user being blocked
   * @returns The created Edge representing the block relationship
   * @throws Error if validation fails
   * 
   * @example
   * ```typescript
   * const blockEdge = await service.blockUser('user123', 'target456');
   * ```
   */
  async blockUser(fromUserId: string, toUserId: string): Promise<Edge> {
    // Validate inputs
    if (!fromUserId || !toUserId) {
      throw new Error('User IDs are required');
    }

    if (fromUserId === toUserId) {
      throw new Error('Cannot block yourself');
    }

    // Remove any existing follow relationship
    const existingFollowEdge = await this.edgeRepository.findByUsers(fromUserId, toUserId);
    if (existingFollowEdge && existingFollowEdge.type === 'follow') {
      await this.edgeRepository.delete(existingFollowEdge.id);
      const followingCounter = await this.counterRepository.decrementFollowing(fromUserId);
      const followersCounter = await this.counterRepository.decrementFollowers(toUserId);
      
      // Publish counter update events
      await this.publishEvent({
        eventType: 'counter_updated',
        fromUserId,
        toUserId,
        timestamp: Date.now(),
        metadata: {
          action: 'block_remove_follow',
          followersCount: followersCounter.followersCount,
          followingCount: followingCounter.followingCount
        }
      });

      // Publish engagement event for recommendation services
      await this.publishRecommendationEvent({
        eventType: 'user_engagement',
        fromUserId,
        toUserId,
        timestamp: Date.now(),
        metadata: {}
      }, {
        action: 'block_remove_follow',
        engagementScore: -1.0,
        relationshipStrength: 'blocked'
      });
    }

    // Remove any existing follow relationship in the other direction
    const reverseFollowEdge = await this.edgeRepository.findByUsers(toUserId, fromUserId);
    if (reverseFollowEdge && reverseFollowEdge.type === 'follow') {
      await this.edgeRepository.delete(reverseFollowEdge.id);
      const reverseFollowingCounter = await this.counterRepository.decrementFollowing(toUserId);
      const reverseFollowersCounter = await this.counterRepository.decrementFollowers(fromUserId);
      
      // Publish counter update events
      await this.publishEvent({
        eventType: 'counter_updated',
        fromUserId: toUserId,
        toUserId: fromUserId,
        timestamp: Date.now(),
        metadata: {
          action: 'block_remove_reverse_follow',
          followersCount: reverseFollowersCounter.followersCount,
          followingCount: reverseFollowingCounter.followingCount
        }
      });

      // Publish engagement event for recommendation services
      await this.publishRecommendationEvent({
        eventType: 'user_engagement',
        fromUserId: toUserId,
        toUserId: fromUserId,
        timestamp: Date.now(),
        metadata: {}
      }, {
        action: 'block_remove_reverse_follow',
        engagementScore: -1.0,
        relationshipStrength: 'blocked_reverse'
      });
    }

    // Create the block edge
    const edge = await this.edgeRepository.create({
      fromUserId,
      toUserId,
      type: 'block',
      metadata: {}
    });

    // Update counters
    const blockedCounter = await this.counterRepository.incrementBlocked(fromUserId);

    // Publish counter update events
    await this.publishEvent({
      eventType: 'counter_updated',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {
        action: 'block',
        blockedCount: blockedCounter.blockedCount
      }
    });

    // Publish engagement event for recommendation services
    await this.publishRecommendationEvent({
      eventType: 'user_engagement',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {}
    }, {
      action: 'block',
      engagementScore: -2.0,
      relationshipStrength: 'blocked'
    });

    // Log audit
    await this.edgeAuditRepository.create({
      fromUserId,
      toUserId,
      action: 'block',
      metadata: {}
    });

    // Publish event for feed services with additional context
    await this.publishFeedEvent({
      eventType: 'block',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {}
    }, {
      action: 'block',
      relationshipType: 'block',
      context: 'user_interaction'
    });

    return edge;
  }

  /**
   * Removes a block relationship between two users.
   * 
   * This method removes an existing block relationship with the following features:
   * - Validates input parameters
   * - Checks for existing block relationships
   * - Updates social counters
   * - Logs audit events
   * - Publishes Kafka events
   * 
   * Note: Unblocking does not automatically restore follow relationships.
   * Users must re-initiate follow requests if desired.
   * 
   * @param fromUserId - The ID of the user initiating the unblock
   * @param toUserId - The ID of the user being unblocked
   * @throws Error if validation fails or if no block relationship exists
   * 
   * @example
   * ```typescript
   * await service.unblockUser('user123', 'target456');
   * ```
   */
  async unblockUser(fromUserId: string, toUserId: string): Promise<void> {
    // Validate inputs
    if (!fromUserId || !toUserId) {
      throw new Error('User IDs are required');
    }

    // Find the edge
    const edge = await this.edgeRepository.findByUsers(fromUserId, toUserId);
    if (!edge || edge.type !== 'block') {
      throw new Error('Not blocking this user');
    }

    // Delete the edge
    await this.edgeRepository.delete(edge.id);

    // Update counters
    const blockedCounter = await this.counterRepository.decrementBlocked(fromUserId);

    // Publish counter update events
    await this.publishEvent({
      eventType: 'counter_updated',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {
        action: 'unblock',
        blockedCount: blockedCounter.blockedCount
      }
    });

    // Publish engagement event for recommendation services
    await this.publishRecommendationEvent({
      eventType: 'user_engagement',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {}
    }, {
      action: 'unblock',
      engagementScore: 0.5,
      relationshipStrength: 'unblocked'
    });

    // Log audit
    await this.edgeAuditRepository.create({
      fromUserId,
      toUserId,
      action: 'unblock',
      metadata: {}
    });

    // Publish event for feed services with additional context
    await this.publishFeedEvent({
      eventType: 'unblock',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {}
    }, {
      action: 'unblock',
      relationshipType: 'block',
      context: 'user_interaction'
    });
  }

  /**
   * Creates a mute relationship between two users.
   * 
   * This method implements muting functionality with the following features:
   * - Validates input parameters
   * - Prevents self-muting
   * - Checks for existing mute relationships
   * - Creates mute edge
   * - Logs audit events
   * - Publishes Kafka events
   * 
   * Muting hides content from a user without affecting follow relationships
   * or notifying the muted user.
   * 
   * @param fromUserId - The ID of the user initiating the mute
   * @param toUserId - The ID of the user being muted
   * @returns The created Edge representing the mute relationship
   * @throws Error if validation fails
   * 
   * @example
   * ```typescript
   * const muteEdge = await service.muteUser('user123', 'target456');
   * ```
   */
  async muteUser(fromUserId: string, toUserId: string): Promise<Edge> {
    // Validate inputs
    if (!fromUserId || !toUserId) {
      throw new Error('User IDs are required');
    }

    if (fromUserId === toUserId) {
      throw new Error('Cannot mute yourself');
    }

    // Check if already muted
    const existingEdge = await this.edgeRepository.findByUsers(fromUserId, toUserId);
    if (existingEdge && existingEdge.type === 'mute') {
      return existingEdge;
    }

    // Create the mute edge
    const edge = await this.edgeRepository.create({
      fromUserId,
      toUserId,
      type: 'mute',
      metadata: {}
    });

    // Log audit
    await this.edgeAuditRepository.create({
      fromUserId,
      toUserId,
      action: 'mute',
      metadata: {}
    });

    // Publish event for feed services with additional context
    await this.publishFeedEvent({
      eventType: 'mute',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {}
    }, {
      action: 'mute',
      relationshipType: 'mute',
      context: 'user_interaction'
    });

    return edge;
  }

  /**
   * Removes a mute relationship between two users.
   * 
   * This method removes an existing mute relationship with the following features:
   * - Validates input parameters
   * - Checks for existing mute relationships
   * - Logs audit events
   * - Publishes Kafka events
   * 
   * @param fromUserId - The ID of the user initiating the unmute
   * @param toUserId - The ID of the user being unmuted
   * @throws Error if validation fails or if no mute relationship exists
   * 
   * @example
   * ```typescript
   * await service.unmuteUser('user123', 'target456');
   * ```
   */
  async unmuteUser(fromUserId: string, toUserId: string): Promise<void> {
    // Validate inputs
    if (!fromUserId || !toUserId) {
      throw new Error('User IDs are required');
    }

    // Find the edge
    const edge = await this.edgeRepository.findByUsers(fromUserId, toUserId);
    if (!edge || edge.type !== 'mute') {
      throw new Error('Not muting this user');
    }

    // Delete the edge
    await this.edgeRepository.delete(edge.id);

    // Log audit
    await this.edgeAuditRepository.create({
      fromUserId,
      toUserId,
      action: 'unmute',
      metadata: {}
    });

    // Publish event for feed services with additional context
    await this.publishFeedEvent({
      eventType: 'unmute',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {}
    }, {
      action: 'unmute',
      relationshipType: 'mute',
      context: 'user_interaction'
    });
  }

  /**
   * Creates a follow request for a private account.
   * 
   * This method implements follow request functionality for private accounts with:
   * - Input validation
   * - Self-request prevention
   * - Duplicate request checking
   * - Expiration handling (30 days)
   * - Kafka event publishing
   * 
   * Follow requests are used for private accounts that require approval before
   * following. Requests expire after 30 days if not accepted or rejected.
   * 
   * @param fromUserId - The ID of the user requesting to follow
   * @param toUserId - The ID of the private account user
   * @returns The created FollowRequest
   * @throws Error if validation fails or operation is not allowed
   * 
   * @example
   * ```typescript
   * const request = await service.createFollowRequest('user123', 'private456');
   * ```
   */
  async createFollowRequest(fromUserId: string, toUserId: string): Promise<FollowRequest> {
    // Validate inputs
    if (!fromUserId || !toUserId) {
      throw new Error('User IDs are required');
    }

    if (fromUserId === toUserId) {
      throw new Error('Cannot send follow request to yourself');
    }

    // Check if already following
    const existingEdge = await this.edgeRepository.findByUsers(fromUserId, toUserId);
    if (existingEdge && existingEdge.type === 'follow') {
      throw new Error('Already following this user');
    }

    // Check if blocked
    const blockedEdge = await this.edgeRepository.findByUsers(toUserId, fromUserId);
    if (blockedEdge && blockedEdge.type === 'block') {
      throw new Error('Cannot send follow request to a user who has blocked you');
    }

    // Check if request already exists
    const existingRequest = await this.followRequestRepository.findByUsers(fromUserId, toUserId);
    if (existingRequest && existingRequest.status === 'pending') {
      return existingRequest;
    }

    // Create the follow request
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 days expiry

    const request = await this.followRequestRepository.create({
      fromUserId,
      toUserId,
      status: 'pending',
      expiresAt
    });

    // Publish event for feed services with additional context
    await this.publishFeedEvent({
      eventType: 'follow_request_created',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: {
        requestId: request.id
      }
    }, {
      action: 'follow_request_created',
      relationshipType: 'follow_request',
      context: 'user_interaction'
    });

    return request;
  }

  /**
   * Accepts a pending follow request.
   * 
   * This method accepts a follow request with the following functionality:
   * - Request validation and existence checking
   * - Expiration checking
   * - Status update to 'accepted'
   * - Creation of follow relationship
   * - Counter updates
   * - Audit logging
   * - Kafka event publishing
   * 
   * @param requestId - The ID of the follow request to accept
   * @returns The created Edge representing the follow relationship
   * @throws Error if validation fails, request not found, or request expired
   * 
   * @example
   * ```typescript
   * const followEdge = await service.acceptFollowRequest('request789');
   * ```
   */
  async acceptFollowRequest(requestId: string): Promise<Edge> {
    // Validate input
    if (!requestId) {
      throw new Error('Request ID is required');
    }

    // Find the request
    const request = await this.followRequestRepository.findById(requestId);
    if (!request) {
      throw new Error('Follow request not found');
    }

    if (request.status !== 'pending') {
      throw new Error('Follow request is not pending');
    }

    // Check if request has expired
    if (request.expiresAt && request.expiresAt < new Date()) {
      await this.followRequestRepository.update(requestId, { status: 'expired' });
      throw new Error('Follow request has expired');
    }

    // Create the follow edge
    const edge = await this.edgeRepository.create({
      fromUserId: request.fromUserId,
      toUserId: request.toUserId,
      type: 'follow',
      metadata: {}
    });

    // Update the request status
    await this.followRequestRepository.update(requestId, { status: 'accepted' });

    // Update counters
    const followingCounter = await this.counterRepository.incrementFollowing(request.fromUserId);
    const followersCounter = await this.counterRepository.incrementFollowers(request.toUserId);

    // Publish counter update events
    await this.publishEvent({
      eventType: 'counter_updated',
      fromUserId: request.fromUserId,
      toUserId: request.toUserId,
      timestamp: Date.now(),
      metadata: {
        action: 'follow_request_accepted',
        followersCount: followersCounter.followersCount,
        followingCount: followingCounter.followingCount
      }
    });

    // Publish engagement event for recommendation services
    await this.publishRecommendationEvent({
      eventType: 'follow_request_accepted',
      fromUserId: request.fromUserId,
      toUserId: request.toUserId,
      timestamp: Date.now(),
      metadata: {}
    }, {
      action: 'follow_request_accepted',
      engagementScore: 1.5,
      relationshipStrength: 'new_follow_via_request'
    });

    // Log audit
    await this.edgeAuditRepository.create({
      fromUserId: request.fromUserId,
      toUserId: request.toUserId,
      action: 'follow',
      metadata: { viaRequest: true }
    });

    // Publish event for feed services with additional context
    await this.publishFeedEvent({
      eventType: 'follow_request_accepted',
      fromUserId: request.fromUserId,
      toUserId: request.toUserId,
      timestamp: Date.now(),
      metadata: {
        requestId: request.id
      }
    }, {
      action: 'follow_request_accepted',
      relationshipType: 'follow_request',
      context: 'user_interaction'
    });

    return edge;
  }

  /**
   * Rejects a pending follow request.
   * 
   * This method rejects a follow request with the following functionality:
   * - Request validation and existence checking
   * - Status update to 'rejected'
   * - Audit logging
   * - Kafka event publishing
   * 
   * Rejected requests are not automatically deleted and can be viewed
   * by the requesting user until they expire.
   * 
   * @param requestId - The ID of the follow request to reject
   * @throws Error if validation fails or request not found
   * 
   * @example
   * ```typescript
   * await service.rejectFollowRequest('request789');
   * ```
   */
  async rejectFollowRequest(requestId: string): Promise<void> {
    // Validate input
    if (!requestId) {
      throw new Error('Request ID is required');
    }

    // Find the request
    const request = await this.followRequestRepository.findById(requestId);
    if (!request) {
      throw new Error('Follow request not found');
    }

    if (request.status !== 'pending') {
      throw new Error('Follow request is not pending');
    }

    // Update the request status
    await this.followRequestRepository.update(requestId, { status: 'rejected' });

    // Log audit
    await this.edgeAuditRepository.create({
      fromUserId: request.fromUserId,
      toUserId: request.toUserId,
      action: 'unfollow',
      metadata: { viaRequest: true, rejected: true }
    });

    // Publish event for feed services with additional context
    await this.publishFeedEvent({
      eventType: 'follow_request_rejected',
      fromUserId: request.fromUserId,
      toUserId: request.toUserId,
      timestamp: Date.now(),
      metadata: {
        requestId: request.id
      }
    }, {
      action: 'follow_request_rejected',
      relationshipType: 'follow_request',
      context: 'user_interaction'
    });
  }

  /**
   * Retrieves a paginated list of followers for a user.
   * 
   * @param userId - The ID of the user whose followers to retrieve
   * @param limit - The maximum number of followers to return
   * @param offset - The number of followers to skip (for pagination)
   * @returns Array of Edge objects representing follow relationships
   * 
   * @example
   * ```typescript
   * const followers = await service.getFollowers('user123', 20, 0);
   * ```
   */
  async getFollowers(userId: string, limit: number, offset: number): Promise<Edge[]> {
    return await this.edgeRepository.getFollowers(userId, limit, offset);
  }

  /**
   * Retrieves a paginated list of users that a user is following.
   * 
   * @param userId - The ID of the user whose following to retrieve
   * @param limit - The maximum number of following to return
   * @param offset - The number of following to skip (for pagination)
   * @returns Array of Edge objects representing follow relationships
   * 
   * @example
   * ```typescript
   * const following = await service.getFollowing('user123', 20, 0);
   * ```
   */
  async getFollowing(userId: string, limit: number, offset: number): Promise<Edge[]> {
    return await this.edgeRepository.getFollowing(userId, limit, offset);
  }

  /**
   * Retrieves a paginated list of mutual connections for a user.
   * 
   * Mutual connections are users where both the specified user and the
   * mutual user are following each other.
   * 
   * @param userId - The ID of the user whose mutuals to retrieve
   * @param limit - The maximum number of mutuals to return
   * @param offset - The number of mutuals to skip (for pagination)
   * @returns Array of Edge objects representing mutual relationships
   * 
   * @example
   * ```typescript
   * const mutuals = await service.getMutuals('user123', 20, 0);
   * ```
   */
  async getMutuals(userId: string, limit: number, offset: number): Promise<Edge[]> {
    return await this.edgeRepository.getMutuals(userId, limit, offset);
  }

  /**
   * Generates follow suggestions for a user based on their social graph.
   * 
   * This method implements an advanced suggestion algorithm that:
   * - Uses Redis caching for improved performance
   * - Analyzes followers of people the user is following
   * - Scores suggestions based on mutual connections and recency
   * - Filters out users the user is already following
   * - Returns results sorted by relevance
   * 
   * The algorithm calculates scores based on:
   * 1. Number of shared connections (mutuals)
   * 2. Recency of follow relationships
   * 3. Engagement signals (simplified as time-based scoring)
   * 
   * @param userId - The ID of the user to generate suggestions for
   * @param limit - The maximum number of suggestions to return
   * @returns An array of user IDs suggested for following
   */
  async getSuggestions(userId: string, limit: number): Promise<string[]> {
    // If Redis cache is available, try to get suggestions from cache
    if (this.neighborCacheRepository) {
      try {
        const cachedSuggestions = await this.neighborCacheRepository.getNeighbors(userId, limit);
        if (cachedSuggestions.length > 0) {
          return cachedSuggestions;
        }
      } catch (error) {
        // If cache fails, fall back to database
        console.warn('Failed to get suggestions from cache, falling back to database', error);
      }
    }
    
    // Get suggestions from database
    const suggestions = await this.getSuggestionsFromDatabase(userId, limit);
    const result = suggestions.map(s => s.userId);
    
    // If Redis cache is available, populate it with the computed suggestions
    if (this.neighborCacheRepository) {
      try {
        // Refresh the cache with the computed suggestions
        await this.refreshNeighborCache(userId);
      } catch (error) {
        console.warn('Failed to populate suggestions cache', error);
      }
    }
    
    return result;
  }

  /**
   * Retrieves a paginated list of pending follow requests for a user.
   * 
   * @param userId - The ID of the user whose follow requests to retrieve
   * @param limit - The maximum number of requests to return
   * @param offset - The number of requests to skip (for pagination)
   * @returns Array of pending FollowRequest objects
   * 
   * @example
   * ```typescript
   * const requests = await service.getFollowRequests('user123', 10, 0);
   * ```
   */
  async getFollowRequests(userId: string, limit: number, offset: number): Promise<FollowRequest[]> {
    return await this.followRequestRepository.findPendingRequests(userId, limit, offset);
  }

  /**
   * Retrieves the social counters for a user.
   * 
   * Returns the current counts for followers, following, and blocked users.
   * 
   * @param userId - The ID of the user whose counters to retrieve
   * @returns Counter object with follower/following/blocked counts, or null if not found
   * 
   * @example
   * ```typescript
   * const counters = await service.getCounter('user123');
   * if (counters) {
   *   console.log(`Followers: ${counters.followersCount}`);
   * }
   * ```
   */
  async getCounter(userId: string): Promise<Counter | null> {
    return await this.counterRepository.findByUserId(userId);
  }

  /**
   * Checks if one user is following another user.
   * 
   * @param fromUserId - The ID of the potential follower
   * @param toUserId - The ID of the potential followee
   * @returns True if fromUserId is following toUserId, false otherwise
   * 
   * @example
   * ```typescript
   * const isFollowing = await service.isFollowing('user123', 'target456');
   * ```
   */
  async isFollowing(fromUserId: string, toUserId: string): Promise<boolean> {
    return await this.edgeRepository.exists(fromUserId, toUserId, 'follow');
  }

  /**
   * Checks if one user has blocked another user.
   * 
   * @param fromUserId - The ID of the potential blocker
   * @param toUserId - The ID of the potential blockee
   * @returns True if fromUserId has blocked toUserId, false otherwise
   * 
   * @example
   * ```typescript
   * const isBlocked = await service.isBlocked('user123', 'target456');
   * ```
   */
  async isBlocked(fromUserId: string, toUserId: string): Promise<boolean> {
    return await this.edgeRepository.exists(fromUserId, toUserId, 'block');
  }

  /**
   * Checks if one user has muted another user.
   * 
   * @param fromUserId - The ID of the potential muter
   * @param toUserId - The ID of the potential mutee
   * @returns True if fromUserId has muted toUserId, false otherwise
   * 
   * @example
   * ```typescript
   * const isMuted = await service.isMuted('user123', 'target456');
   * ```
   */
  async isMuted(fromUserId: string, toUserId: string): Promise<boolean> {
    return await this.edgeRepository.exists(fromUserId, toUserId, 'mute');
  }

  /**
   * Refreshes the neighbor cache for a user.
   * 
   * Clears the existing cache and recomputes suggestions for the specified user,
   * then populates the cache with the new suggestions and their scores.
   * 
   * @param userId - The ID of the user whose cache to refresh
   * 
   * @example
   * ```typescript
   * await service.refreshNeighborCache('user123');
   * ```
   */
  async refreshNeighborCache(userId: string): Promise<void> {
    if (!this.neighborCacheRepository) {
      return;
    }

    // Clear existing cache
    await this.neighborCacheRepository.clearUserCache(userId);

    // Get suggestions for the user
    const suggestions = await this.getSuggestionsFromDatabase(userId, 100);
    
    // Add each suggestion to the cache with a score based on relevance
    for (const suggestion of suggestions) {
      // Use the suggestion score as the cache score
      await this.neighborCacheRepository.addNeighbor(userId, suggestion.userId, suggestion.score);
    }
  }

  /**
   * Updates a specific neighbor's score in the cache.
   * 
   * Adjusts the score of a neighbor relationship in the cache by applying
   * a delta value. If the neighbor is not in the cache, adds them with
   * the delta as their initial score.
   * 
   * @param userId - The ID of the user whose cache to update
   * @param neighborId - The ID of the neighbor to update
   * @param deltaScore - The change in score to apply (can be positive or negative)
   * 
   * @example
   * ```typescript
   * // Increase neighbor score by 1.5
   * await service.updateNeighborScore('user123', 'neighbor456', 1.5);
   * 
   * // Decrease neighbor score by 0.5
   * await service.updateNeighborScore('user123', 'neighbor456', -0.5);
   * ```
   */
  async updateNeighborScore(userId: string, neighborId: string, deltaScore: number): Promise<void> {
    if (!this.neighborCacheRepository) {
      return;
    }

    try {
      // Get current score
      const currentScore = await this.neighborCacheRepository.getNeighborScore(userId, neighborId);
      
      if (currentScore !== null) {
        // Update with new score
        const newScore = Math.max(0, currentScore + deltaScore);
        await this.neighborCacheRepository.updateNeighborScore(userId, neighborId, newScore);
      } else {
        // If not in cache, add with base score plus delta
        await this.neighborCacheRepository.addNeighbor(userId, neighborId, Math.max(0, deltaScore));
      }
    } catch (error) {
      console.warn('Failed to update neighbor score in cache', error);
    }
  }

  /**
   * Generates follow suggestions for a user based on their social graph.
   * This method is used internally to compute suggestions that can be cached.
   * 
   * Enhanced algorithm that considers:
   * 1. Number of shared connections (mutuals)
   * 2. Recency of follow relationships
   * 3. Engagement signals (based on interaction frequency)
   * 4. Profile similarity and activity levels
   * 5. Content-based similarity when available
   * 
   * @param userId - The ID of the user to generate suggestions for
   * @param limit - The maximum number of suggestions to return
   * @returns An array of suggestion objects with user IDs and scores
   */
  private async getSuggestionsFromDatabase(userId: string, limit: number): Promise<{userId: string, score: number}[]> {
    // Get user's following
    const following = await this.edgeRepository.getFollowing(userId, 1000, 0);
    
    // Create a map to track suggestion scores
    const suggestionScores = new Map<string, number>();
    
    // For each person the user is following, get their followers
    for (const edge of following) {
      const theirFollowers = await this.edgeRepository.getFollowers(edge.toUserId, 100, 0);
      
      for (const followerEdge of theirFollowers) {
        const suggestedUserId = followerEdge.fromUserId;
        
        // Skip the user themselves and people they're already following
        if (suggestedUserId === userId) continue;
        
        // Calculate score based on multiple factors:
        // 1. Number of shared connections (mutuals)
        // 2. Recency of follow
        // 3. Engagement signals (interaction frequency)
        // 4. Profile/activity similarity
        
        const existingScore = suggestionScores.get(suggestedUserId) || 0;
        
        // Base score for being a follower of someone the user follows
        let score = 1.0;
        
        // Boost score for mutual connections (shared connections)
        const isMutual = following.some(f => f.toUserId === suggestedUserId);
        if (isMutual) {
          score += 3.0; // Higher boost for mutuals
        }
        
        // Boost score based on recency (more recent follows get higher scores)
        const timeDiff = Date.now() - followerEdge.createdAt.getTime();
        const recencyBoost = Math.max(0, 1 - timeDiff / (30 * 24 * 60 * 60 * 1000)); // Normalize to 30 days
        score += recencyBoost * 2.0; // Up to 2 points for recency
        
        // Boost score based on the popularity of the connection that led to this suggestion
        // More popular accounts that follow someone tend to suggest better accounts
        const connectorPopularity = await this.getPopularityScore(edge.toUserId);
        score += connectorPopularity * 0.5; // Up to 0.5 points for connector popularity
        
        // Boost score based on activity level of the suggested user
        const suggestedUserActivity = await this.getActivityScore(suggestedUserId);
        score += suggestedUserActivity * 1.5; // Up to 1.5 points for activity
        
        suggestionScores.set(suggestedUserId, existingScore + score);
      }
    }
    
    // Remove people the user is already following
    for (const edge of following) {
      suggestionScores.delete(edge.toUserId);
    }
    
    // Convert to array and sort by score (descending)
    const sortedSuggestions = Array.from(suggestionScores.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([userId, score]) => ({ userId, score }));
    
    // Limit results
    return sortedSuggestions.slice(0, limit);
  }

  /**
   * Calculates a popularity score for a user based on their follower count.
   * 
   * Uses a logarithmic normalization to convert raw follower counts into
   * a normalized score between 0 and 1. This prevents extremely popular
   * accounts from dominating suggestion scores.
   * 
   * @param userId - The ID of the user
   * @returns A normalized popularity score between 0 and 1
   * 
   * @private
   */
  private async getPopularityScore(userId: string): Promise<number> {
    try {
      const counter = await this.counterRepository.findByUserId(userId);
      if (!counter) return 0;
      
      // Normalize follower count to a score between 0 and 1
      // Using logarithmic scale to prevent extremely popular accounts from dominating
      const followers = counter.followersCount;
      if (followers <= 0) return 0;
      
      // Logarithmic normalization: log(followers + 1) / log(maxExpectedFollowers)
      const maxExpectedFollowers = 1000000; // 1 million
      const normalizedScore = Math.log(followers + 1) / Math.log(maxExpectedFollowers);
      
      // Clamp between 0 and 1
      return Math.max(0, Math.min(1, normalizedScore));
    } catch (error) {
      console.warn('Failed to calculate popularity score', error);
      return 0;
    }
  }

  /**
   * Calculates an activity score for a user based on their recent activity.
   * 
   * Currently based on recent follow activity (last 7 days), but in a full
   * implementation would consider posts, comments, likes, and other interactions.
   * 
   * @param userId - The ID of the user
   * @returns An activity score between 0 and 1
   * 
   * @private
   */
  private async getActivityScore(userId: string): Promise<number> {
    try {
      // For now, we'll use a simplified approach based on recent follows
      // In a real implementation, this would consider posts, comments, likes, etc.
      const recentFollows = await this.edgeRepository.getRecentFollowing(userId, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)); // Last 7 days
      
      // Normalize activity to a score between 0 and 1
      // Assuming 100 follows in a week is highly active
      const maxExpectedWeeklyFollows = 100;
      const activityScore = Math.min(1, recentFollows.length / maxExpectedWeeklyFollows);
      
      return activityScore;
    } catch (error) {
      console.warn('Failed to calculate activity score', error);
      return 0;
    }
  }

  /**
   * Publishes a single social graph event to Kafka.
   * 
   * Handles error logging and graceful failure if Kafka publishing fails.
   * 
   * @param event - The social graph event to publish
   * 
   * @private
   */
  private async publishEvent(event: SocialGraphEvent): Promise<void> {
    if (!this.kafkaEventPublisher) {
      return;
    }

    try {
      await this.kafkaEventPublisher.publishEvent(event);
    } catch (error) {
      console.warn('Failed to publish social graph event to Kafka', error);
    }
  }

  /**
   * Publishes a batch of social graph events to Kafka for better performance.
   * 
   * Uses enhanced batch publishing when available, otherwise falls back to
   * individual event publishing.
   * 
   * @param events - Array of social graph events to publish
   * 
   * @private
   */
  private async publishEvents(events: SocialGraphEvent[]): Promise<void> {
    if (!this.kafkaEventPublisher || events.length === 0) {
      return;
    }

    try {
      // Use the enhanced batch publishing if available
      if (this.kafkaEventPublisher.publishEvents) {
        await this.kafkaEventPublisher.publishEvents(events);
      } else {
        // Fallback to individual publishing
        for (const event of events) {
          await this.kafkaEventPublisher.publishEvent(event);
        }
      }
    } catch (error) {
      console.warn('Failed to publish social graph events to Kafka', error);
    }
  }

  /**
   * Publishes a specialized event for feed services with additional context.
   * 
   * Uses enhanced feed event publishing when available, otherwise falls back to
   * regular event publishing with context embedded in metadata.
   * 
   * @param event - The base social graph event
   * @param context - Additional context for feed services
   * 
   * @private
   */
  private async publishFeedEvent(event: SocialGraphEvent, context: Record<string, any>): Promise<void> {
    if (!this.kafkaEventPublisher) {
      return;
    }

    try {
      // Use the enhanced feed event publishing if available
      if (this.kafkaEventPublisher.publishFeedEvent) {
        await this.kafkaEventPublisher.publishFeedEvent(event, context);
      } else {
        // Fallback to regular event publishing with context in metadata
        const enrichedEvent = {
          ...event,
          metadata: {
            ...event.metadata,
            ...context,
            service: 'social-graph',
            timestamp: Date.now()
          }
        };
        await this.kafkaEventPublisher.publishEvent(enrichedEvent);
      }
    } catch (error) {
      console.warn('Failed to publish feed event to Kafka', error);
    }
  }

  /**
   * Publishes a specialized event for recommendation services with engagement data.
   * 
   * Uses enhanced recommendation event publishing when available, otherwise falls back to
   * regular event publishing with engagement data embedded in metadata.
   * 
   * @param event - The base social graph event
   * @param engagementData - Engagement metrics for recommendation services
   * 
   * @private
   */
  private async publishRecommendationEvent(event: SocialGraphEvent, engagementData: Record<string, any>): Promise<void> {
    if (!this.kafkaEventPublisher) {
      return;
    }

    try {
      // Use the enhanced recommendation event publishing if available
      if (this.kafkaEventPublisher.publishRecommendationEvent) {
        await this.kafkaEventPublisher.publishRecommendationEvent(event, engagementData);
      } else {
        // Fallback to regular event publishing with engagement data in metadata
        const enrichedEvent = {
          ...event,
          eventType: 'user_engagement' as const,
          metadata: {
            ...event.metadata,
            ...engagementData,
            service: 'social-graph',
            timestamp: Date.now()
          }
        };
        await this.kafkaEventPublisher.publishEvent(enrichedEvent);
      }
    } catch (error) {
      console.warn('Failed to publish recommendation event to Kafka', error);
    }
  }

  /**
   * Checks if a user is considered a celebrity based on follower count.
   * 
   * A user is considered a celebrity if they have 10,000 or more followers.
   * 
   * @param userId - The ID of the user to check
   * @returns True if the user is a celebrity, false otherwise
   * 
   * @example
   * ```typescript
   * const isCelebrity = await service.isCelebrity('user123');
   * ```
   */
  async isCelebrity(userId: string): Promise<boolean> {
    // Get user's follower count
    const counter = await this.counterRepository.findByUserId(userId);
    const followerCount = counter?.followersCount || 0;

    // Check if user is a celebrity (has more than 10,000 followers)
    return followerCount >= 10000;
  }

  /**
   * Checks if a user is considered a follow farmer based on their behavior.
   * 
   * Delegates to the FollowFarmDetectionService to analyze the user's
   * follow behavior patterns.
   * 
   * @param userId - The ID of the user to check
   * @returns True if the user is a follow farmer, false otherwise
   * 
   * @example
   * ```typescript
   * const isFollowFarmer = await service.isFollowFarmer('user123');
   * ```
   */
  async isFollowFarmer(userId: string): Promise<boolean> {
    const detectionResult = await this.followFarmDetectionService.detectFollowFarmActivity(userId);
    return detectionResult.isFollowFarmer;
  }

  // ProLink networking features
  async createProfessionalConnection(fromUserId: string, toUserId: string, connectionType: string, metadata?: Record<string, any>): Promise<Edge> {
    // Validate inputs
    if (!fromUserId || !toUserId || !connectionType) {
      throw new Error('User IDs and connection type are required');
    }

    if (fromUserId === toUserId) {
      throw new Error('Cannot create a professional connection with yourself');
    }

    // For professional connections, we'll use 'follow' type but add connection type to metadata
    // This allows us to maintain the social graph structure while supporting professional types
    const fullMetadata = {
      ...metadata,
      connectionType,
      isProfessional: true
    };

    // Check if already connected in the same way
    const existingEdge = await this.edgeRepository.findByUsers(fromUserId, toUserId);
    if (existingEdge && existingEdge.type === 'follow' && existingEdge.metadata?.connectionType === connectionType) {
      return existingEdge;
    }

    // Check if blocked (cannot connect if blocked)
    const blockedEdge = await this.edgeRepository.findByUsers(toUserId, fromUserId);
    if (blockedEdge && blockedEdge.type === 'block') {
      throw new Error('Cannot create a professional connection with a user who has blocked you');
    }

    // Create the professional connection edge with 'follow' type and connection type in metadata
    const edge = await this.edgeRepository.create({
      fromUserId,
      toUserId,
      type: 'follow',
      metadata: fullMetadata
    });

    // Log audit
    await this.edgeAuditRepository.create({
      fromUserId,
      toUserId,
      action: 'professional_connection_created',
      metadata: { connectionType, ...metadata }
    });

    // Publish event for feed services
    await this.publishFeedEvent({
      eventType: 'relationship_change',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: { connectionType, ...metadata }
    }, {
      action: 'professional_connection_created',
      relationshipType: connectionType,
      context: 'professional_networking'
    });

    return edge;
  }

  async removeProfessionalConnection(fromUserId: string, toUserId: string, connectionType: string): Promise<void> {
    // Validate inputs
    if (!fromUserId || !toUserId || !connectionType) {
      throw new Error('User IDs and connection type are required');
    }

    // Find the edge with the specific professional connection type
    const edge = await this.edgeRepository.findByUsers(fromUserId, toUserId);
    if (!edge || edge.type !== 'follow' || edge.metadata?.connectionType !== connectionType) {
      throw new Error('Professional connection not found');
    }

    // Delete the edge
    await this.edgeRepository.delete(edge.id);

    // Log audit
    await this.edgeAuditRepository.create({
      fromUserId,
      toUserId,
      action: 'professional_connection_removed',
      metadata: { connectionType }
    });

    // Publish event for feed services
    await this.publishFeedEvent({
      eventType: 'relationship_change',
      fromUserId,
      toUserId,
      timestamp: Date.now(),
      metadata: { connectionType }
    }, {
      action: 'professional_connection_removed',
      relationshipType: connectionType,
      context: 'professional_networking'
    });
  }

  // Local discovery features
  async findLocalUsers(userId: string, latitude: number, longitude: number, radiusKm: number, interests?: string[], limit: number = 20): Promise<string[]> {
    // Log the request for analytics
    await this.edgeAuditRepository.create({
      fromUserId: userId,
      toUserId: userId, // Self-reference for local discovery
      action: 'local_discovery_request',
      metadata: { 
        latitude, 
        longitude, 
        radiusKm, 
        interests: interests || [],
        limit 
      }
    });

    // If location discovery service is available, use it
    if (this.locationDiscoveryService) {
      try {
        const location: Location = { latitude, longitude };
        const nearbyUsers = await this.locationDiscoveryService.findNearbyUsers(
          location, 
          radiusKm, 
          interests, 
          limit
        );
        
        // If recommendation integration service is available, enhance with recommendations
        if (this.recommendationIntegrationService && nearbyUsers.length > 0) {
          try {
            // Send interaction to recommendation engine about local discovery
            await this.recommendationIntegrationService.sendInteraction(
              userId,
              'local_discovery',
              nearbyUsers[0], // Using first user as example
              { latitude, longitude, radiusKm, interests }
            );
          } catch (recError) {
            console.error('Error sending interaction to recommendation engine:', recError);
          }
        }
        
        return nearbyUsers;
      } catch (error) {
        console.error('Error in location discovery service:', error);
        // Fallback to empty array if service fails
        return [];
      }
    }

    // If search discovery integration service is available, try to get users
    if (this.searchDiscoveryIntegrationService) {
      try {
        const searchResult = await this.searchDiscoveryIntegrationService.searchUsers({
          userId,
          filters: {
            location: { latitude, longitude, radiusKm },
            interests,
            excludeUserIds: [userId] // Exclude the requesting user
          },
          limit
        });
        
        return searchResult.users.map(user => user.id);
      } catch (error) {
        console.error('Error in search discovery integration service:', error);
        // Fallback to empty array if service fails
        return [];
      }
    }
    
    // If recommendation integration service is available, try to get recommendations
    if (this.recommendationIntegrationService) {
      try {
        const recommendations = await this.recommendationIntegrationService.getRecommendations({
          userId,
          context: 'local_discovery',
          limit,
          filters: {
            location: { latitude, longitude, radiusKm },
            interests
          }
        });
        
        return recommendations.map(rec => rec.userId);
      } catch (error) {
        console.error('Error in recommendation integration service:', error);
        // Fallback to empty array if service fails
        return [];
      }
    }
    
    // For now, return an empty array - this will be implemented when
    // integration with search-discovery-service is properly added
    return [];
  }

  async getLocalStoriesAndTrends(latitude: number, longitude: number, radiusKm: number, limit: number = 10): Promise<LocalTrend[]> {
    // If trend analysis service is available, use it
    if (this.trendAnalysisService) {
      try {
        const trends = await this.trendAnalysisService.getLocalTrends(
          latitude,
          longitude,
          radiusKm,
          limit
        );
        
        // If recommendation integration service is available, enhance with recommendations
        if (this.recommendationIntegrationService) {
          try {
            // Send interaction to recommendation engine about trend request
            await this.recommendationIntegrationService.reportEngagement(
              'system', // Using system as user for location-based trends
              'trend_request',
              trends.length,
              JSON.stringify({ latitude, longitude, radiusKm })
            );
          } catch (recError) {
            console.error('Error reporting engagement to recommendation engine:', recError);
          }
        }
        
        return trends;
      } catch (error) {
        console.error('Error in trend analysis service:', error);
        // Fallback to empty array if service fails
        return [];
      }
    }

    // If search discovery integration service is available, try to get trends
    if (this.searchDiscoveryIntegrationService) {
      try {
        const trendingTopics = await this.searchDiscoveryIntegrationService.getTrendingTopics(
          { latitude, longitude, radiusKm },
          limit
        );
        
        // Convert trending topics to LocalTrend format
        return trendingTopics.map((topic, index) => ({
          id: `trend_${Date.now()}_${index}`,
          title: topic,
          description: `Trending topic in your area: ${topic}`,
          location: { latitude, longitude },
          radiusKm,
          engagementCount: Math.floor(Math.random() * 1000) + 100, // Random engagement count
          createdAt: new Date(),
          metadata: { category: 'local', source: 'search_discovery_service' }
        }));
      } catch (error) {
        console.error('Error in search discovery integration service:', error);
        // Fallback to empty array if service fails
        return [];
      }
    }
    
    // If recommendation integration service is available, try to get trends
    if (this.recommendationIntegrationService) {
      try {
        const trendingTopics = await this.recommendationIntegrationService.getTrendingTopics(
          { latitude, longitude, radiusKm },
          limit
        );
        
        // Convert trending topics to LocalTrend format
        return trendingTopics.map((topic, index) => ({
          id: `trend_${Date.now()}_${index}`,
          title: topic,
          description: `Trending topic in your area: ${topic}`,
          location: { latitude, longitude },
          radiusKm,
          engagementCount: Math.floor(Math.random() * 1000) + 100, // Random engagement count
          createdAt: new Date(),
          metadata: { category: 'local', source: 'recommendation_engine' }
        }));
      } catch (error) {
        console.error('Error in recommendation integration service:', error);
        // Fallback to empty array if service fails
        return [];
      }
    }
    
    // For now, return an empty array - this will be implemented when
    // integration with recommendation-engine is properly added
    return [];
  }

  // AI-powered features
  async getConversationStarters(fromUserId: string, toUserId: string): Promise<ConversationStarter[]> {
    // Log the request for analytics
    await this.edgeAuditRepository.create({
      fromUserId,
      toUserId,
      action: 'conversation_starters_requested',
      metadata: {}
    });

    // If AI gateway integration service is available, use it
    if (this.aiGatewayIntegrationService) {
      try {
        return await this.aiGatewayIntegrationService.getConversationStarters(
          fromUserId,
          toUserId
        );
      } catch (error) {
        console.error('Error in AI gateway integration service:', error);
        // If AI gateway fails, try AI conversation service
        if (this.aiConversationService) {
          try {
            return await this.aiConversationService.getConversationStarters(
              fromUserId,
              toUserId
            );
          } catch (aiError) {
            console.error('Error in AI conversation service:', aiError);
          }
        }
        
        // Fallback to default starters if all services fail
        const now = new Date();
        return [
          {
            id: `cs_${Date.now()}_fallback1`,
            text: 'I noticed we both share an interest in technology. What got you interested in this field?',
            category: 'common_interests',
            relevanceScore: 0.9,
            createdAt: now
          },
          {
            id: `cs_${Date.now()}_fallback2`,
            text: 'What projects are you currently working on that excite you the most?',
            category: 'professional',
            relevanceScore: 0.8,
            createdAt: now
          },
          {
            id: `cs_${Date.now()}_fallback3`,
            text: 'I saw your recent post about sustainable practices. How do you incorporate sustainability in your work?',
            category: 'recent_activity',
            relevanceScore: 0.7,
            createdAt: now
          }
        ];
      }
    }

    // If AI conversation service is available, use it
    if (this.aiConversationService) {
      try {
        return await this.aiConversationService.getConversationStarters(
          fromUserId,
          toUserId
        );
      } catch (error) {
        console.error('Error in AI conversation service:', error);
        // Fallback to default starters if service fails
        const now = new Date();
        return [
          {
            id: `cs_${Date.now()}_fallback1`,
            text: 'I noticed we both share an interest in technology. What got you interested in this field?',
            category: 'common_interests',
            relevanceScore: 0.9,
            createdAt: now
          },
          {
            id: `cs_${Date.now()}_fallback2`,
            text: 'What projects are you currently working on that excite you the most?',
            category: 'professional',
            relevanceScore: 0.8,
            createdAt: now
          },
          {
            id: `cs_${Date.now()}_fallback3`,
            text: 'I saw your recent post about sustainable practices. How do you incorporate sustainability in your work?',
            category: 'recent_activity',
            relevanceScore: 0.7,
            createdAt: now
          }
        ];
      }
    }
    
    // For now, return some default starters
    const now = new Date();
    return [
      {
        id: `cs_${Date.now()}_default1`,
        text: 'I noticed we both share an interest in technology. What got you interested in this field?',
        category: 'common_interests',
        relevanceScore: 0.9,
        createdAt: now
      },
      {
        id: `cs_${Date.now()}_default2`,
        text: 'What projects are you currently working on that excite you the most?',
        category: 'professional',
        relevanceScore: 0.8,
        createdAt: now
      },
      {
        id: `cs_${Date.now()}_default3`,
        text: 'I saw your recent post about sustainable practices. How do you incorporate sustainability in your work?',
        category: 'recent_activity',
        relevanceScore: 0.7,
        createdAt: now
      }
    ];
  }

  async getMeetupSuggestions(userId: string, location?: { latitude: number, longitude: number }, interests?: string[]): Promise<MeetupSuggestion[]> {
    // Log the request for analytics
    await this.edgeAuditRepository.create({
      fromUserId: userId,
      toUserId: userId, // Self-reference for suggestions
      action: 'meetup_suggestions_requested',
      metadata: { location, interests: interests || [] }
    });

    // If AI gateway integration service is available, use it
    if (this.aiGatewayIntegrationService) {
      try {
        return await this.aiGatewayIntegrationService.getMeetupSuggestions(
          userId,
          location,
          interests
        );
      } catch (error) {
        console.error('Error in AI gateway integration service:', error);
        // If AI gateway fails, try AI meetup service
        if (this.aiMeetupService) {
          try {
            return await this.aiMeetupService.getMeetupSuggestions(
              userId,
              location ? {
                latitude: location.latitude,
                longitude: location.longitude,
                name: location.latitude + ',' + location.longitude // Generate a name from coordinates
              } : undefined,
              interests
            );
          } catch (aiError) {
            console.error('Error in AI meetup service:', aiError);
          }
        }
        
        // Fallback to default suggestions if all services fail
        const now = new Date();
        return [
          {
            id: `ms_${Date.now()}_fallback1`,
            title: 'Tech Innovation Meetup',
            description: 'Discuss the latest trends in tech and innovation',
            location: {
              latitude: location?.latitude || 37.7749,
              longitude: location?.longitude || -122.4194,
              name: 'Default Tech Center'
            },
            timeSuggestion: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
            category: 'technology',
            participants: [],
            maxParticipants: 20,
            relevanceScore: 0.85,
            createdAt: now,
            metadata: { interests: interests || [] }
          },
          {
            id: `ms_${Date.now()}_fallback2`,
            title: 'Sustainable Practices Workshop',
            description: 'Learn about sustainable practices in your industry',
            location: {
              latitude: location?.latitude || 37.7749,
              longitude: location?.longitude || -122.4194,
              name: 'Default Sustainability Hub'
            },
            timeSuggestion: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
            category: 'sustainability',
            participants: [],
            maxParticipants: 15,
            relevanceScore: 0.78,
            createdAt: now,
            metadata: { interests: interests || [] }
          }
        ];
      }
    }

    // If AI meetup service is available, use it
    if (this.aiMeetupService) {
      try {
        return await this.aiMeetupService.getMeetupSuggestions(
          userId,
          location ? {
            latitude: location.latitude,
            longitude: location.longitude,
            name: location.latitude + ',' + location.longitude // Generate a name from coordinates
          } : undefined,
          interests
        );
      } catch (error) {
        console.error('Error in AI meetup service:', error);
        // Fallback to default suggestions if service fails
        const now = new Date();
        return [
          {
            id: `ms_${Date.now()}_fallback1`,
            title: 'Tech Innovation Meetup',
            description: 'Discuss the latest trends in tech and innovation',
            location: {
              latitude: location?.latitude || 37.7749,
              longitude: location?.longitude || -122.4194,
              name: 'Default Tech Center'
            },
            timeSuggestion: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
            category: 'technology',
            participants: [],
            maxParticipants: 20,
            relevanceScore: 0.85,
            createdAt: now,
            metadata: { interests: interests || [] }
          },
          {
            id: `ms_${Date.now()}_fallback2`,
            title: 'Sustainable Practices Workshop',
            description: 'Learn about sustainable practices in your industry',
            location: {
              latitude: location?.latitude || 37.7749,
              longitude: location?.longitude || -122.4194,
              name: 'Default Sustainability Hub'
            },
            timeSuggestion: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
            category: 'sustainability',
            participants: [],
            maxParticipants: 15,
            relevanceScore: 0.78,
            createdAt: now,
            metadata: { interests: interests || [] }
          }
        ];
      }
    }
    
    // For now, return some default suggestions
    const now = new Date();
    return [
      {
        id: `ms_${Date.now()}_default1`,
        title: 'Tech Innovation Meetup',
        description: 'Discuss the latest trends in tech and innovation',
        location: {
          latitude: location?.latitude || 37.7749,
          longitude: location?.longitude || -122.4194,
          name: 'Default Tech Center'
        },
        timeSuggestion: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        category: 'technology',
        participants: [],
        maxParticipants: 20,
        relevanceScore: 0.85,
        createdAt: now,
        metadata: { interests: interests || [] }
      },
      {
        id: `ms_${Date.now()}_default2`,
        title: 'Sustainable Practices Workshop',
        description: 'Learn about sustainable practices in your industry',
        location: {
          latitude: location?.latitude || 37.7749,
          longitude: location?.longitude || -122.4194,
          name: 'Default Sustainability Hub'
        },
        timeSuggestion: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        category: 'sustainability',
        participants: [],
        maxParticipants: 15,
        relevanceScore: 0.78,
        createdAt: now,
        metadata: { interests: interests || [] }
      }
    ];
  }

  async getSharedActivityPrompts(fromUserId: string, toUserId: string): Promise<ActivityPrompt[]> {
    // Log the request for analytics
    await this.edgeAuditRepository.create({
      fromUserId,
      toUserId,
      action: 'activity_prompts_requested',
      metadata: {}
    });

    // If AI gateway integration service is available, use it
    if (this.aiGatewayIntegrationService) {
      try {
        return await this.aiGatewayIntegrationService.getSharedActivityPrompts(
          fromUserId,
          toUserId
        );
      } catch (error) {
        console.error('Error in AI gateway integration service:', error);
        // If AI gateway fails, try AI activity service
        if (this.aiActivityService) {
          try {
            return await this.aiActivityService.getSharedActivityPrompts(
              fromUserId,
              toUserId
            );
          } catch (aiError) {
            console.error('Error in AI activity service:', aiError);
          }
        }
        
        // Fallback to default prompts if all services fail
        const now = new Date();
        return [
          {
            id: `ap_${Date.now()}_fallback1`,
            title: 'Collaborative Project Brainstorm',
            description: 'Spend 30 minutes brainstorming ideas for a new project together',
            category: 'collaboration',
            suggestedTime: '30 minutes',
            duration: '30 minutes',
            relevanceScore: 0.9,
            createdAt: now,
            metadata: { type: 'brainstorm', participants: [fromUserId, toUserId] }
          },
          {
            id: `ap_${Date.now()}_fallback2`,
            title: 'Industry Article Discussion',
            description: 'Read and discuss an interesting article related to your field',
            category: 'learning',
            suggestedTime: '20 minutes',
            duration: '20-30 minutes',
            relevanceScore: 0.85,
            createdAt: now,
            metadata: { type: 'discussion', participants: [fromUserId, toUserId] }
          },
          {
            id: `ap_${Date.now()}_fallback3`,
            title: 'Skill Sharing Session',
            description: 'Share a skill or knowledge area with each other',
            category: 'development',
            suggestedTime: '45 minutes',
            duration: '30-60 minutes',
            relevanceScore: 0.8,
            createdAt: now,
            metadata: { type: 'skill_share', participants: [fromUserId, toUserId] }
          }
        ];
      }
    }

    // If AI activity service is available, use it
    if (this.aiActivityService) {
      try {
        return await this.aiActivityService.getSharedActivityPrompts(
          fromUserId,
          toUserId
        );
      } catch (error) {
        console.error('Error in AI activity service:', error);
        // Fallback to default prompts if service fails
        const now = new Date();
        return [
          {
            id: `ap_${Date.now()}_fallback1`,
            title: 'Collaborative Project Brainstorm',
            description: 'Spend 30 minutes brainstorming ideas for a new project together',
            category: 'collaboration',
            suggestedTime: '30 minutes',
            duration: '30 minutes',
            relevanceScore: 0.9,
            createdAt: now,
            metadata: { type: 'brainstorm', participants: [fromUserId, toUserId] }
          },
          {
            id: `ap_${Date.now()}_fallback2`,
            title: 'Industry Article Discussion',
            description: 'Read and discuss an interesting article related to your field',
            category: 'learning',
            suggestedTime: '20 minutes',
            duration: '20-30 minutes',
            relevanceScore: 0.85,
            createdAt: now,
            metadata: { type: 'discussion', participants: [fromUserId, toUserId] }
          },
          {
            id: `ap_${Date.now()}_fallback3`,
            title: 'Skill Sharing Session',
            description: 'Share a skill or knowledge area with each other',
            category: 'development',
            suggestedTime: '45 minutes',
            duration: '30-60 minutes',
            relevanceScore: 0.8,
            createdAt: now,
            metadata: { type: 'skill_share', participants: [fromUserId, toUserId] }
          }
        ];
      }
    }
    
    // For now, return some default prompts
    const now = new Date();
    return [
      {
        id: `ap_${Date.now()}_default1`,
        title: 'Collaborative Project Brainstorm',
        description: 'Spend 30 minutes brainstorming ideas for a new project together',
        category: 'collaboration',
        suggestedTime: '30 minutes',
        duration: '30 minutes',
        relevanceScore: 0.9,
        createdAt: now,
        metadata: { type: 'brainstorm', participants: [fromUserId, toUserId] }
      },
      {
        id: `ap_${Date.now()}_default2`,
        title: 'Industry Article Discussion',
        description: 'Read and discuss an interesting article related to your field',
        category: 'learning',
        suggestedTime: '20 minutes',
        duration: '20-30 minutes',
        relevanceScore: 0.85,
        createdAt: now,
        metadata: { type: 'discussion', participants: [fromUserId, toUserId] }
      },
      {
        id: `ap_${Date.now()}_default3`,
        title: 'Skill Sharing Session',
        description: 'Share a skill or knowledge area with each other',
        category: 'development',
        suggestedTime: '45 minutes',
        duration: '30-60 minutes',
        relevanceScore: 0.8,
        createdAt: now,
        metadata: { type: 'skill_share', participants: [fromUserId, toUserId] }
      }
    ];
  }
}