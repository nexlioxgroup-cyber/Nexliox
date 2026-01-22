import { FollowFarmDetectionService } from '../../src/application/services/FollowFarmDetectionService';
import { EdgeRepository } from '../../src/domain/repositories/EdgeRepository';
import { FollowRequestRepository } from '../../src/domain/repositories/FollowRequestRepository';

// Mock EdgeRepository
const mockEdgeRepository: jest.Mocked<EdgeRepository> = {
  create: jest.fn(),
  findByUsers: jest.fn(),
  findByUserAndType: jest.fn(),
  delete: jest.fn(),
  update: jest.fn(),
  exists: jest.fn(),
  getFollowers: jest.fn(),
  getFollowing: jest.fn(),
  getMutuals: jest.fn(),
  getRecentFollowing: jest.fn()
};

// Mock FollowRequestRepository
const mockFollowRequestRepository: jest.Mocked<FollowRequestRepository> = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUsers: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findPendingRequests: jest.fn(),
  expireRequests: jest.fn(),
  getRecentRequests: jest.fn()
};

describe('FollowFarmDetectionService Enhanced', () => {
  let followFarmDetectionService: FollowFarmDetectionService;
  
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create service without Redis (for basic tests)
    followFarmDetectionService = new FollowFarmDetectionService(mockEdgeRepository, mockFollowRequestRepository);
  });

  describe('detectFollowFarmActivity', () => {
    it('should detect a follow farmer with high follow volume and low acceptance rate', async () => {
      const userId = 'follow-farmer';
      
      // Mock 1500 follows in the last 24 hours
      mockEdgeRepository.getRecentFollowing.mockResolvedValue(Array(1500).fill({
        fromUserId: userId,
        toUserId: 'target-user',
        type: 'follow',
        createdAt: new Date()
      }));

      // Mock follow requests with low acceptance rate (10 accepted out of 1500)
      const followRequests = Array(1500).fill(null).map((_, index) => ({
        id: `request-${index}`,
        fromUserId: userId,
        toUserId: `target-${index}`,
        status: index < 10 ? 'accepted' : 'rejected', // Only 10 accepted
        createdAt: new Date()
      }));
      
      mockFollowRequestRepository.getRecentRequests.mockResolvedValue(followRequests);

      const result = await followFarmDetectionService.detectFollowFarmActivity(userId);

      expect(result.isFollowFarmer).toBe(true);
      expect(result.riskScore).toBeGreaterThan(90);
      expect(result.reason).toContain('High follow volume');
      expect(result.reason).toContain('low acceptance rate');
    });

    it('should not detect a follow farmer with normal follow volume', async () => {
      const userId = 'normal-user';
      
      // Mock 500 follows in the last 24 hours (below threshold)
      mockEdgeRepository.getRecentFollowing.mockResolvedValue(Array(500).fill({
        fromUserId: userId,
        toUserId: 'target-user',
        type: 'follow',
        createdAt: new Date()
      }));

      const result = await followFarmDetectionService.detectFollowFarmActivity(userId);

      expect(result.isFollowFarmer).toBe(false);
      expect(result.riskScore).toBe(0);
    });

    it('should not detect a follow farmer with high acceptance rate', async () => {
      const userId = 'engaging-user';
      
      // Mock 1500 follows in the last 24 hours
      mockEdgeRepository.getRecentFollowing.mockResolvedValue(Array(1500).fill({
        fromUserId: userId,
        toUserId: 'target-user',
        type: 'follow',
        createdAt: new Date()
      }));

      // Mock follow requests with high acceptance rate (500 accepted out of 1500)
      const followRequests = Array(1500).fill(null).map((_, index) => ({
        id: `request-${index}`,
        fromUserId: userId,
        toUserId: `target-${index}`,
        status: index < 500 ? 'accepted' : 'rejected', // 500 accepted
        createdAt: new Date()
      }));
      
      mockFollowRequestRepository.getRecentRequests.mockResolvedValue(followRequests);

      const result = await followFarmDetectionService.detectFollowFarmActivity(userId);

      expect(result.isFollowFarmer).toBe(false);
      expect(result.riskScore).toBe(0);
    });
  });

  describe('shouldThrottleUser', () => {
    it('should throttle a detected follow farmer', async () => {
      const userId = 'follow-farmer';
      
      // Mock detection to return a follow farmer
      jest.spyOn(followFarmDetectionService, 'detectFollowFarmActivity').mockResolvedValue({
        isFollowFarmer: true,
        reason: 'High follow volume with low acceptance rate',
        riskScore: 95
      });

      const result = await followFarmDetectionService.shouldThrottleUser(userId);

      expect(result).toBe(true);
    });

    it('should not throttle a non-follow farmer', async () => {
      const userId = 'normal-user';
      
      // Mock detection to return a non-follow farmer
      jest.spyOn(followFarmDetectionService, 'detectFollowFarmActivity').mockResolvedValue({
        isFollowFarmer: false,
        riskScore: 0
      });

      const result = await followFarmDetectionService.shouldThrottleUser(userId);

      expect(result).toBe(false);
    });
  });
});