import { FollowFarmDetectionService } from '../../src/application/services/FollowFarmDetectionService';

// Mock repositories
const mockEdgeRepository = {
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

const mockFollowRequestRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUsers: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findPendingRequests: jest.fn(),
  expireRequests: jest.fn(),
  getRecentRequests: jest.fn()
};

describe('FollowFarmDetectionService', () => {
  let followFarmDetectionService: FollowFarmDetectionService;

  beforeEach(() => {
    followFarmDetectionService = new FollowFarmDetectionService(
      mockEdgeRepository as any,
      mockFollowRequestRepository as any
    );

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('detectFollowFarmActivity', () => {
    it('should detect a follow farmer with high follow volume and low acceptance rate', async () => {
      const userId = 'follow-farmer';
      
      // Mock 1001 recent follows (over the 1000 threshold)
      mockEdgeRepository.getRecentFollowing.mockResolvedValue(new Array(1001));
      
      // Mock 200 recent follow requests with only 1 accepted (0.5% acceptance rate)
      const followRequests = new Array(200);
      followRequests[0] = { status: 'accepted' };
      for (let i = 1; i < 200; i++) {
        followRequests[i] = { status: 'rejected' };
      }
      mockFollowRequestRepository.getRecentRequests.mockResolvedValue(followRequests);

      const result = await followFarmDetectionService.detectFollowFarmActivity(userId);

      expect(result.isFollowFarmer).toBe(true);
      expect(result.riskScore).toBeGreaterThan(90);
      expect(result.reason).toContain('High follow volume');
      expect(result.reason).toContain('low acceptance rate');
    });

    it('should not flag a user with normal follow behavior', async () => {
      const userId = 'normal-user';
      
      // Mock 100 recent follows (under the 1000 threshold)
      mockEdgeRepository.getRecentFollowing.mockResolvedValue(new Array(100));
      
      // Mock 50 recent follow requests with 25 accepted (50% acceptance rate)
      const followRequests = new Array(50);
      for (let i = 0; i < 25; i++) {
        followRequests[i] = { status: 'accepted' };
      }
      for (let i = 25; i < 50; i++) {
        followRequests[i] = { status: 'rejected' };
      }
      mockFollowRequestRepository.getRecentRequests.mockResolvedValue(followRequests);

      const result = await followFarmDetectionService.detectFollowFarmActivity(userId);

      expect(result.isFollowFarmer).toBe(false);
      expect(result.riskScore).toBe(0);
    });

    it('should not flag a user with high follow volume but good acceptance rate', async () => {
      const userId = 'popular-user';
      
      // Mock 1001 recent follows (over the 1000 threshold)
      mockEdgeRepository.getRecentFollowing.mockResolvedValue(new Array(1001));
      
      // Mock 200 recent follow requests with 100 accepted (50% acceptance rate)
      const followRequests = new Array(200);
      for (let i = 0; i < 100; i++) {
        followRequests[i] = { status: 'accepted' };
      }
      for (let i = 100; i < 200; i++) {
        followRequests[i] = { status: 'rejected' };
      }
      mockFollowRequestRepository.getRecentRequests.mockResolvedValue(followRequests);

      const result = await followFarmDetectionService.detectFollowFarmActivity(userId);

      expect(result.isFollowFarmer).toBe(false);
      expect(result.riskScore).toBe(0);
    });

    it('should handle empty follow request data', async () => {
      const userId = 'new-user';
      
      // Mock 1001 recent follows (over the 1000 threshold)
      mockEdgeRepository.getRecentFollowing.mockResolvedValue(new Array(1001));
      
      // Mock no recent follow requests
      mockFollowRequestRepository.getRecentRequests.mockResolvedValue([]);

      const result = await followFarmDetectionService.detectFollowFarmActivity(userId);

      expect(result.isFollowFarmer).toBe(false);
      expect(result.riskScore).toBe(0);
    });
  });

  describe('shouldThrottleUser', () => {
    it('should return true for follow farmers', async () => {
      const userId = 'follow-farmer';
      
      // Mock the detectFollowFarmActivity method to return a follow farmer
      jest.spyOn(followFarmDetectionService, 'detectFollowFarmActivity').mockResolvedValue({
        isFollowFarmer: true,
        reason: 'High follow volume with low acceptance rate',
        riskScore: 95
      });

      const result = await followFarmDetectionService.shouldThrottleUser(userId);

      expect(result).toBe(true);
    });

    it('should return false for normal users', async () => {
      const userId = 'normal-user';
      
      // Mock the detectFollowFarmActivity method to return a normal user
      jest.spyOn(followFarmDetectionService, 'detectFollowFarmActivity').mockResolvedValue({
        isFollowFarmer: false,
        riskScore: 0
      });

      const result = await followFarmDetectionService.shouldThrottleUser(userId);

      expect(result).toBe(false);
    });
  });
});