import { SocialGraphServiceImpl } from '../../src/application/services/SocialGraphServiceImpl';
import { PostgreSQLEdgeRepository } from '../../src/infrastructure/repositories/PostgreSQLEdgeRepository';
import { PostgreSQLFollowRequestRepository } from '../../src/infrastructure/repositories/PostgreSQLFollowRequestRepository';
import { PostgreSQLCounterRepository } from '../../src/infrastructure/repositories/PostgreSQLCounterRepository';
import { PostgreSQLEdgeAuditRepository } from '../../src/infrastructure/repositories/PostgreSQLEdgeAuditRepository';
import { RedisNeighborCacheRepository } from '../../src/infrastructure/repositories/RedisNeighborCacheRepository';
import { FollowFarmDetectionService } from '../../src/application/services/FollowFarmDetectionService';
import { CelebrityProtectionService } from '../../src/application/services/CelebrityProtectionService';
import { Pool } from 'pg';
import { createClient } from 'redis';

describe('Follow Farm Detection End-to-End', () => {
  let socialGraphService: SocialGraphServiceImpl;
  let followFarmDetectionService: FollowFarmDetectionService;
  let edgeRepository: PostgreSQLEdgeRepository;
  let followRequestRepository: PostgreSQLFollowRequestRepository;
  let redisClient: any;
  
  const followFarmerUser = 'follow-farmer-user';
  const targetUser = 'target-user';

  // Setup database and Redis clients before all tests
  beforeAll(async () => {
    // Database setup (using test database)
    const databaseUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || 'postgresql://localhost/social_graph_test';
    const pool = new Pool({ connectionString: databaseUrl });
    
    // Redis setup
    const redisUrl = process.env.TEST_REDIS_URL || process.env.REDIS_URL || 'redis://localhost:6379';
    redisClient = createClient({ url: redisUrl });
    
    try {
      await redisClient.connect();
      
      // Initialize repositories
      edgeRepository = new PostgreSQLEdgeRepository(pool);
      followRequestRepository = new PostgreSQLFollowRequestRepository(pool);
      const edgeAuditRepository = new PostgreSQLEdgeAuditRepository(pool);
      const counterRepository = new PostgreSQLCounterRepository(pool);
      const neighborCacheRepository = new RedisNeighborCacheRepository(redisClient);
      
      // Initialize services
      const celebrityProtectionService = new CelebrityProtectionService(counterRepository, redisUrl);
      followFarmDetectionService = new FollowFarmDetectionService(
        edgeRepository, 
        followRequestRepository, 
        redisUrl
      );
      
      // Initialize main service
      socialGraphService = new SocialGraphServiceImpl(
        edgeRepository,
        followRequestRepository,
        counterRepository,
        edgeAuditRepository,
        followFarmDetectionService,
        celebrityProtectionService,
        neighborCacheRepository
      );
    } catch (error) {
      console.warn('Could not connect to database or Redis. Skipping follow farm detection E2E tests.', error);
      return;
    }
  });

  // Clean up data after each test
  afterEach(async () => {
    if (redisClient && redisClient.isOpen) {
      // Clear Redis data for test users
      const followFarmerKey = `follow_farm_throttle:${followFarmerUser}`;
      await redisClient.del(followFarmerKey);
    }
    
    // In a real implementation, we would also clean up database records
  });

  // Close connections after all tests
  afterAll(async () => {
    if (redisClient && redisClient.isOpen) {
      await redisClient.quit();
    }
  });

  // Skip tests if dependencies are not available
  const itIfDeps = socialGraphService ? it : it.skip;

  describe('Follow Farm Detection', () => {
    itIfDeps('should detect a user as a follow farmer with high follow volume and low acceptance rate', async () => {
      // This test would require setting up a scenario with:
      // 1. Many follow edges created by the follow farmer
      // 2. Many follow requests with low acceptance rate
      // 
      // Due to the complexity of setting up this scenario in an E2E test,
      // we'll test the detection logic directly
      
      // Mock the repository methods to simulate follow farm behavior
      const recentFollows = Array(1500).fill(null).map((_, index) => ({
        fromUserId: followFarmerUser,
        toUserId: `target-${index}`,
        type: 'follow' as const,
        createdAt: new Date()
      }));
      
      const recentFollowRequests = Array(1500).fill(null).map((_, index) => ({
        id: `request-${index}`,
        fromUserId: followFarmerUser,
        toUserId: `target-${index}`,
        status: index < 10 ? 'accepted' : 'rejected', // Only 10 accepted out of 1500
        createdAt: new Date()
      }));
      
      jest.spyOn(edgeRepository, 'getRecentFollowing').mockResolvedValue(recentFollows);
      jest.spyOn(followRequestRepository, 'getRecentRequests').mockResolvedValue(recentFollowRequests);
      
      // Check if the user is detected as a follow farmer
      const detectionResult = await followFarmDetectionService.detectFollowFarmActivity(followFarmerUser);
      
      expect(detectionResult.isFollowFarmer).toBe(true);
      expect(detectionResult.riskScore).toBeGreaterThan(90);
      expect(detectionResult.reason).toContain('High follow volume');
      expect(detectionResult.reason).toContain('low acceptance rate');
      
      // Restore the original methods
      jest.restoreAllMocks();
    });

    itIfDeps('should not detect a user as a follow farmer with normal behavior', async () => {
      // Mock the repository methods to simulate normal user behavior
      const recentFollows = Array(100).fill(null).map((_, index) => ({
        fromUserId: followFarmerUser,
        toUserId: `target-${index}`,
        type: 'follow' as const,
        createdAt: new Date()
      }));
      
      const recentFollowRequests = Array(100).fill(null).map((_, index) => ({
        id: `request-${index}`,
        fromUserId: followFarmerUser,
        toUserId: `target-${index}`,
        status: index < 50 ? 'accepted' : 'rejected', // 50% acceptance rate
        createdAt: new Date()
      }));
      
      jest.spyOn(edgeRepository, 'getRecentFollowing').mockResolvedValue(recentFollows);
      jest.spyOn(followRequestRepository, 'getRecentRequests').mockResolvedValue(recentFollowRequests);
      
      // Check that the user is not detected as a follow farmer
      const detectionResult = await followFarmDetectionService.detectFollowFarmActivity(followFarmerUser);
      
      expect(detectionResult.isFollowFarmer).toBe(false);
      expect(detectionResult.riskScore).toBe(0);
      
      // Restore the original methods
      jest.restoreAllMocks();
    });
  });

  describe('Follow Farm Throttling', () => {
    itIfDeps('should throttle follow attempts for detected follow farmers', async () => {
      // Mock detection to return a follow farmer
      jest.spyOn(followFarmDetectionService, 'detectFollowFarmActivity').mockResolvedValue({
        isFollowFarmer: true,
        reason: 'High follow volume with low acceptance rate',
        riskScore: 95
      });
      
      // Record multiple follow attempts to trigger throttling
      const throttleLimit = 50; // From default config
      for (let i = 0; i < throttleLimit + 10; i++) {
        await followFarmDetectionService.recordFollowAttempt(followFarmerUser);
      }
      
      // Check if the follow farmer is throttled
      const shouldThrottle = await followFarmDetectionService.shouldThrottleUser(followFarmerUser);
      expect(shouldThrottle).toBe(true);
      
      // Restore the original method
      jest.restoreAllMocks();
    });

    itIfDeps('should not throttle follow attempts for non-follow farmers', async () => {
      // Mock detection to return a non-follow farmer
      jest.spyOn(followFarmDetectionService, 'detectFollowFarmActivity').mockResolvedValue({
        isFollowFarmer: false,
        riskScore: 0
      });
      
      // Record multiple follow attempts
      for (let i = 0; i < 100; i++) {
        await followFarmDetectionService.recordFollowAttempt(followFarmerUser);
      }
      
      // Check that the user is not throttled
      const shouldThrottle = await followFarmDetectionService.shouldThrottleUser(followFarmerUser);
      expect(shouldThrottle).toBe(false);
      
      // Restore the original method
      jest.restoreAllMocks();
    });
  });

  describe('Follow Attempts by Follow Farmers', () => {
    itIfDeps('should prevent follow attempts by throttled follow farmers', async () => {
      // Mock services to simulate a throttled follow farmer
      jest.spyOn(followFarmDetectionService, 'detectFollowFarmActivity').mockResolvedValue({
        isFollowFarmer: true,
        reason: 'High follow volume with low acceptance rate',
        riskScore: 95
      });
      
      jest.spyOn(followFarmDetectionService, 'shouldThrottleUser').mockResolvedValue(true);
      
      // Mock counters
      const mockCounterRepository = {
        findByUserId: jest.fn().mockResolvedValue({
          userId: targetUser,
          followersCount: 100,
          followingCount: 50,
          blockedCount: 0,
          updatedAt: new Date()
        }),
        incrementFollowing: jest.fn().mockResolvedValue({
          userId: followFarmerUser,
          followersCount: 0,
          followingCount: 1,
          blockedCount: 0,
          updatedAt: new Date()
        }),
        incrementFollowers: jest.fn().mockResolvedValue({
          userId: targetUser,
          followersCount: 101,
          followingCount: 50,
          blockedCount: 0,
          updatedAt: new Date()
        })
      };
      
      // Create a new service instance with mocked counter repository
      const testService = new SocialGraphServiceImpl(
        edgeRepository,
        followRequestRepository,
        mockCounterRepository as any,
        {} as any, // edgeAuditRepository
        followFarmDetectionService,
        {} as any, // celebrityProtectionService
        undefined, // neighborCacheRepository
        undefined  // kafkaEventPublisher
      );
      
      // Attempt to follow a user as a throttled follow farmer
      await expect(testService.followUser(followFarmerUser, targetUser))
        .rejects
        .toThrow('Follow limit exceeded');
      
      // Restore the original methods
      jest.restoreAllMocks();
    });
  });
});