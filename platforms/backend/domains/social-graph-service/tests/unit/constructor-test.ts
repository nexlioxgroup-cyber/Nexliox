import { SocialGraphServiceImpl } from '../../src/application/services/SocialGraphServiceImpl';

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

const mockCounterRepository = {
  create: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  incrementFollowers: jest.fn(),
  decrementFollowers: jest.fn(),
  incrementFollowing: jest.fn(),
  decrementFollowing: jest.fn(),
  incrementBlocked: jest.fn(),
  decrementBlocked: jest.fn()
};

const mockEdgeAuditRepository = {
  create: jest.fn(),
  findByUserId: jest.fn(),
  findByAction: jest.fn(),
  deleteOlderThan: jest.fn()
};

const mockNeighborCacheRepository = {
  addNeighbor: jest.fn(),
  getNeighbors: jest.fn(),
  removeNeighbor: jest.fn(),
  clearUserCache: jest.fn()
};

const mockKafkaEventPublisher = {
  publishEvent: jest.fn(),
  connect: jest.fn(),
  disconnect: jest.fn()
};

// Mock services
const mockFollowFarmDetectionService = {
  detectFollowFarmActivity: jest.fn(),
  shouldThrottleUser: jest.fn()
};

const mockCelebrityProtectionService = {
  checkCelebrityProtection: jest.fn(),
  requiresVerification: jest.fn()
};

describe('SocialGraphServiceImpl Constructor', () => {
  it('should create an instance with all parameters', () => {
    const service = new SocialGraphServiceImpl(
      mockEdgeRepository as any,
      mockFollowRequestRepository as any,
      mockCounterRepository as any,
      mockEdgeAuditRepository as any,
      mockFollowFarmDetectionService as any,
      mockCelebrityProtectionService as any,
      mockNeighborCacheRepository as any,
      mockKafkaEventPublisher as any
    );
    
    expect(service).toBeDefined();
  });
  
  it('should create an instance with minimal parameters', () => {
    const service = new SocialGraphServiceImpl(
      mockEdgeRepository as any,
      mockFollowRequestRepository as any,
      mockCounterRepository as any,
      mockEdgeAuditRepository as any,
      mockFollowFarmDetectionService as any,
      mockCelebrityProtectionService as any,
      undefined,
      undefined
    );
    
    expect(service).toBeDefined();
  });
});