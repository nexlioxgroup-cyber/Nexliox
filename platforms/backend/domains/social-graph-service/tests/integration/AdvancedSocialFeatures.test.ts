import { SocialGraphServiceImpl } from '../../src/application/services/SocialGraphServiceImpl';
import { EdgeRepository } from '../../src/domain/repositories/EdgeRepository';
import { FollowRequestRepository } from '../../src/domain/repositories/FollowRequestRepository';
import { CounterRepository } from '../../src/domain/repositories/CounterRepository';
import { EdgeAuditRepository } from '../../src/domain/repositories/EdgeAuditRepository';
import { FollowFarmDetectionService } from '../../src/application/services/FollowFarmDetectionService';
import { CelebrityProtectionService } from '../../src/application/services/CelebrityProtectionService';
import { LocationDiscoveryService } from '../../src/application/services/LocationDiscoveryService';
import { TrendAnalysisService } from '../../src/application/services/TrendAnalysisService';
import { AIConversationService } from '../../src/application/services/AIConversationService';
import { AIMeetupService } from '../../src/application/services/AIMeetupService';
import { AIActivityService } from '../../src/application/services/AIActivityService';
import { RecommendationIntegrationService } from '../../src/application/services/RecommendationIntegrationService';
import { SearchDiscoveryIntegrationService } from '../../src/application/services/SearchDiscoveryIntegrationService';
import { AIGatewayIntegrationService } from '../../src/application/services/AIGatewayIntegrationService';

// Mock repositories and services for testing
class MockEdgeRepository implements Partial<EdgeRepository> {
  create = jest.fn();
  findByUsers = jest.fn();
  delete = jest.fn();
  getFollowers = jest.fn();
  getFollowing = jest.fn();
  getMutuals = jest.fn();
  exists = jest.fn();
}

class MockFollowRequestRepository implements Partial<FollowRequestRepository> {
  create = jest.fn();
  findByUsers = jest.fn();
  findById = jest.fn();
  update = jest.fn();
  findPendingRequests = jest.fn();
}

class MockCounterRepository implements Partial<CounterRepository> {
  findByUserId = jest.fn();
  incrementFollowing = jest.fn();
  incrementFollowers = jest.fn();
  decrementFollowing = jest.fn();
  decrementFollowers = jest.fn();
  incrementBlocked = jest.fn();
  decrementBlocked = jest.fn();
}

class MockEdgeAuditRepository implements Partial<EdgeAuditRepository> {
  create = jest.fn();
}

class MockLocationDiscoveryService implements Partial<LocationDiscoveryService> {
  findNearbyUsers = jest.fn();
  updateUserLocation = jest.fn();
  getUserLocation = jest.fn();
  calculateDistance = jest.fn();
}

class MockTrendAnalysisService implements Partial<TrendAnalysisService> {
  getLocalTrends = jest.fn();
  getTrendingTopics = jest.fn();
  updateTrendData = jest.fn();
}

class MockAIConversationService implements Partial<AIConversationService> {
  getConversationStarters = jest.fn();
  getPersonalizedStarters = jest.fn();
  getFollowUpSuggestions = jest.fn();
}

class MockAIMeetupService implements Partial<AIMeetupService> {
  getMeetupSuggestions = jest.fn();
  createMeetupSuggestion = jest.fn();
  joinMeetup = jest.fn();
  leaveMeetup = jest.fn();
}

class MockAIActivityService implements Partial<AIActivityService> {
  getSharedActivityPrompts = jest.fn();
  getPersonalizedActivityPrompts = jest.fn();
  createActivityPrompt = jest.fn();
  getTrendingActivityPrompts = jest.fn();
}

class MockRecommendationIntegrationService implements Partial<RecommendationIntegrationService> {
  getRecommendations = jest.fn();
  sendInteraction = jest.fn();
  updateUserInterests = jest.fn();
  getTrendingTopics = jest.fn();
  reportEngagement = jest.fn();
}

class MockSearchDiscoveryIntegrationService implements Partial<SearchDiscoveryIntegrationService> {
  searchUsers = jest.fn();
  indexUser = jest.fn();
  updateUserLocation = jest.fn();
  updateUserInterests = jest.fn();
  removeUser = jest.fn();
  getTrendingTopics = jest.fn();
}

class MockAIGatewayIntegrationService implements Partial<AIGatewayIntegrationService> {
  getConversationStarters = jest.fn();
  getMeetupSuggestions = jest.fn();
  getSharedActivityPrompts = jest.fn();
  getAIContent = jest.fn();
}

describe('Advanced Social Features Integration Tests', () => {
  let socialGraphService: SocialGraphServiceImpl;
  let mockEdgeRepository: MockEdgeRepository;
  let mockFollowRequestRepository: MockFollowRequestRepository;
  let mockCounterRepository: MockCounterRepository;
  let mockEdgeAuditRepository: MockEdgeAuditRepository;
  let mockFollowFarmDetectionService: FollowFarmDetectionService;
  let mockCelebrityProtectionService: CelebrityProtectionService;
  let mockLocationDiscoveryService: MockLocationDiscoveryService;
  let mockTrendAnalysisService: MockTrendAnalysisService;
  let mockAIConversationService: MockAIConversationService;
  let mockAIMeetupService: MockAIMeetupService;
  let mockAIActivityService: MockAIActivityService;
  let mockRecommendationIntegrationService: MockRecommendationIntegrationService;
  let mockSearchDiscoveryIntegrationService: MockSearchDiscoveryIntegrationService;
  let mockAIGatewayIntegrationService: MockAIGatewayIntegrationService;

  beforeEach(() => {
    mockEdgeRepository = new MockEdgeRepository();
    mockFollowRequestRepository = new MockFollowRequestRepository();
    mockCounterRepository = new MockCounterRepository();
    mockEdgeAuditRepository = new MockEdgeAuditRepository();
    mockFollowFarmDetectionService = new FollowFarmDetectionService(mockEdgeRepository as any, mockFollowRequestRepository as any);
    mockCelebrityProtectionService = new CelebrityProtectionService(mockCounterRepository as any);
    mockLocationDiscoveryService = new MockLocationDiscoveryService();
    mockTrendAnalysisService = new MockTrendAnalysisService();
    mockAIConversationService = new MockAIConversationService();
    mockAIMeetupService = new MockAIMeetupService();
    mockAIActivityService = new MockAIActivityService();
    mockRecommendationIntegrationService = new MockRecommendationIntegrationService();
    mockSearchDiscoveryIntegrationService = new MockSearchDiscoveryIntegrationService();
    mockAIGatewayIntegrationService = new MockAIGatewayIntegrationService();

    socialGraphService = new SocialGraphServiceImpl(
      mockEdgeRepository as any,
      mockFollowRequestRepository as any,
      mockCounterRepository as any,
      mockEdgeAuditRepository as any,
      mockFollowFarmDetectionService,
      mockCelebrityProtectionService,
      undefined, // neighborCacheRepository
      undefined, // kafkaEventPublisher
      mockLocationDiscoveryService as any,
      mockTrendAnalysisService as any,
      mockAIConversationService as any,
      mockAIMeetupService as any,
      mockAIActivityService as any,
      mockRecommendationIntegrationService as any,
      mockSearchDiscoveryIntegrationService as any,
      mockAIGatewayIntegrationService as any
    );
  });

  describe('ProLink networking features', () => {
    it('should create a professional connection', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      const connectionType = 'colleague';
      
      mockEdgeRepository.create.mockResolvedValue({
        id: 'edge1',
        fromUserId,
        toUserId,
        type: 'follow',
        metadata: { connectionType, isProfessional: true },
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const result = await socialGraphService.createProfessionalConnection(fromUserId, toUserId, connectionType);

      expect(mockEdgeRepository.create).toHaveBeenCalledWith({
        fromUserId,
        toUserId,
        type: 'follow',
        metadata: { connectionType, isProfessional: true }
      });
      expect(result.fromUserId).toBe(fromUserId);
      expect(result.toUserId).toBe(toUserId);
      expect(result.metadata?.connectionType).toBe(connectionType);
    });

    it('should remove a professional connection', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      const connectionType = 'colleague';
      
      mockEdgeRepository.findByUsers.mockResolvedValue({
        id: 'edge1',
        fromUserId,
        toUserId,
        type: 'follow',
        metadata: { connectionType, isProfessional: true },
        createdAt: new Date(),
        updatedAt: new Date()
      });

      await socialGraphService.removeProfessionalConnection(fromUserId, toUserId, connectionType);

      expect(mockEdgeRepository.findByUsers).toHaveBeenCalledWith(fromUserId, toUserId);
      expect(mockEdgeRepository.delete).toHaveBeenCalledWith('edge1');
    });
  });

  describe('Local People Discovery features', () => {
    it('should find local users with location discovery service', async () => {
      const userId = 'user1';
      const latitude = 37.7749;
      const longitude = -122.4194;
      const radiusKm = 10;
      
      mockLocationDiscoveryService.findNearbyUsers.mockResolvedValue(['user2', 'user3']);
      
      const result = await socialGraphService.findLocalUsers(userId, latitude, longitude, radiusKm);

      expect(mockLocationDiscoveryService.findNearbyUsers).toHaveBeenCalledWith(
        { latitude, longitude },
        radiusKm,
        undefined,
        20
      );
      expect(result).toEqual(['user2', 'user3']);
    });

    it('should find local users with search discovery integration service', async () => {
      const userId = 'user1';
      const latitude = 37.7749;
      const longitude = -122.4194;
      const radiusKm = 10;
      
      // Set up location discovery service to return empty array to trigger fallback
      mockLocationDiscoveryService.findNearbyUsers.mockResolvedValue([]);
      
      // Mock search discovery service
      (mockSearchDiscoveryIntegrationService.searchUsers as jest.Mock).mockResolvedValue({
        users: [
          { id: 'user2', username: 'user2', displayName: 'User 2' },
          { id: 'user3', username: 'user3', displayName: 'User 3' }
        ],
        total: 2,
        tookMs: 100
      });
      
      const result = await socialGraphService.findLocalUsers(userId, latitude, longitude, radiusKm);

      expect(mockSearchDiscoveryIntegrationService.searchUsers).toHaveBeenCalledWith({
        userId,
        filters: {
          location: { latitude, longitude, radiusKm },
          interests: undefined,
          excludeUserIds: [userId]
        },
        limit: 20
      });
      expect(result).toEqual(['user2', 'user3']);
    });
  });

  describe('Local Stories & Trends features', () => {
    it('should get local stories and trends with trend analysis service', async () => {
      const latitude = 37.7749;
      const longitude = -122.4194;
      const radiusKm = 10;
      
      mockTrendAnalysisService.getLocalTrends.mockResolvedValue([
        {
          id: 'trend1',
          title: 'Tech Innovation',
          description: 'Trending in tech',
          location: { latitude, longitude },
          radiusKm,
          engagementCount: 100,
          createdAt: new Date()
        }
      ]);
      
      const result = await socialGraphService.getLocalStoriesAndTrends(latitude, longitude, radiusKm);

      expect(mockTrendAnalysisService.getLocalTrends).toHaveBeenCalledWith(
        latitude,
        longitude,
        radiusKm,
        10
      );
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Tech Innovation');
    });
  });

  describe('AI-powered features', () => {
    it('should get conversation starters with AI gateway service', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      
      (mockAIGatewayIntegrationService.getConversationStarters as jest.Mock).mockResolvedValue([
        {
          id: 'cs1',
          text: 'Hello there!',
          category: 'greeting',
          relevanceScore: 0.9,
          createdAt: new Date()
        }
      ]);
      
      const result = await socialGraphService.getConversationStarters(fromUserId, toUserId);

      expect(mockAIGatewayIntegrationService.getConversationStarters).toHaveBeenCalledWith(
        fromUserId,
        toUserId
      );
      expect(result).toHaveLength(1);
      expect(result[0].text).toBe('Hello there!');
    });

    it('should get meetup suggestions with AI gateway service', async () => {
      const userId = 'user1';
      const location = { latitude: 37.7749, longitude: -122.4194 };
      const interests = ['technology'];
      
      (mockAIGatewayIntegrationService.getMeetupSuggestions as jest.Mock).mockResolvedValue([
        {
          id: 'ms1',
          title: 'Tech Meetup',
          description: 'Tech meetup in SF',
          location: {
            latitude: 37.7749,
            longitude: -122.4194,
            name: 'SF Center'
          },
          timeSuggestion: new Date(),
          category: 'technology',
          participants: [],
          maxParticipants: 20,
          relevanceScore: 0.8,
          createdAt: new Date(),
          metadata: {}
        }
      ]);
      
      const result = await socialGraphService.getMeetupSuggestions(userId, location, interests);

      expect(mockAIGatewayIntegrationService.getMeetupSuggestions).toHaveBeenCalledWith(
        userId,
        location,
        interests
      );
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Tech Meetup');
    });

    it('should get shared activity prompts with AI gateway service', async () => {
      const fromUserId = 'user1';
      const toUserId = 'user2';
      
      (mockAIGatewayIntegrationService.getSharedActivityPrompts as jest.Mock).mockResolvedValue([
        {
          id: 'ap1',
          title: 'Project Brainstorm',
          description: 'Brainstorm a project together',
          category: 'collaboration',
          suggestedTime: '30 minutes',
          duration: '30 minutes',
          relevanceScore: 0.9,
          createdAt: new Date(),
          metadata: {}
        }
      ]);
      
      const result = await socialGraphService.getSharedActivityPrompts(fromUserId, toUserId);

      expect(mockAIGatewayIntegrationService.getSharedActivityPrompts).toHaveBeenCalledWith(
        fromUserId,
        toUserId
      );
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Project Brainstorm');
    });
  });
});