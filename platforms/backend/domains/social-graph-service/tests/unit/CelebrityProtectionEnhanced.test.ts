import { CelebrityProtectionService } from '../../src/application/services/CelebrityProtectionService';
import { CounterRepository } from '../../src/domain/repositories/CounterRepository';
import { Counter } from '../../src/domain/models/Counter';

// Mock CounterRepository
const mockCounterRepository: jest.Mocked<CounterRepository> = {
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

describe('CelebrityProtectionService Enhanced', () => {
  let celebrityProtectionService: CelebrityProtectionService;
  
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create service without Redis (for basic tests)
    celebrityProtectionService = new CelebrityProtectionService(mockCounterRepository);
  });

  describe('checkCelebrityProtection', () => {
    it('should identify a user as a celebrity if they have 10,000 or more followers', async () => {
      const userId = 'celebrity-user';
      
      mockCounterRepository.findByUserId.mockResolvedValue({
        userId,
        followersCount: 15000,
        followingCount: 100,
        blockedCount: 50,
        updatedAt: new Date()
      } as Counter);

      const result = await celebrityProtectionService.checkCelebrityProtection(userId);

      expect(result.isCelebrity).toBe(true);
      expect(result.isThrottled).toBe(false);
      expect(result.remainingRequests).toBe(100);
    });

    it('should not identify a user as a celebrity if they have less than 10,000 followers', async () => {
      const userId = 'regular-user';
      
      mockCounterRepository.findByUserId.mockResolvedValue({
        userId,
        followersCount: 5000,
        followingCount: 100,
        blockedCount: 50,
        updatedAt: new Date()
      } as Counter);

      const result = await celebrityProtectionService.checkCelebrityProtection(userId);

      expect(result.isCelebrity).toBe(false);
      expect(result.isThrottled).toBe(false);
      expect(result.remainingRequests).toBe(Infinity);
    });

    it('should handle case where user has no counter data', async () => {
      const userId = 'new-user';
      
      mockCounterRepository.findByUserId.mockResolvedValue(null);

      const result = await celebrityProtectionService.checkCelebrityProtection(userId);

      expect(result.isCelebrity).toBe(false);
      expect(result.isThrottled).toBe(false);
      expect(result.remainingRequests).toBe(Infinity);
    });
  });

  describe('requiresVerification', () => {
    it('should require verification for celebrity users', async () => {
      const userId = 'celebrity-user';
      
      mockCounterRepository.findByUserId.mockResolvedValue({
        userId,
        followersCount: 15000,
        followingCount: 100,
        blockedCount: 50,
        updatedAt: new Date()
      } as Counter);

      const result = await celebrityProtectionService.requiresVerification(userId);

      expect(result).toBe(true);
    });

    it('should not require verification for non-celebrity users', async () => {
      const userId = 'regular-user';
      
      mockCounterRepository.findByUserId.mockResolvedValue({
        userId,
        followersCount: 5000,
        followingCount: 100,
        blockedCount: 50,
        updatedAt: new Date()
      } as Counter);

      const result = await celebrityProtectionService.requiresVerification(userId);

      expect(result).toBe(false);
    });
  });
});