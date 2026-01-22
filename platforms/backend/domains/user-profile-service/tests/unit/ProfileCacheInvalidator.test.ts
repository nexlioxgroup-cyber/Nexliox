import { ProfileCacheInvalidator } from '../../src/background-jobs/ProfileCacheInvalidator';
import { ProfileService } from '../../src/application/services/ProfileService';
import { ProfileRepository } from '../../src/domain/repositories/ProfileRepository';

// Mock implementations
const mockProfileService = {} as unknown as ProfileService;

const mockProfileRepository = {
  findAll: jest.fn(),
} as unknown as ProfileRepository;

describe('ProfileCacheInvalidator', () => {
  let profileCacheInvalidator: ProfileCacheInvalidator;
  let consoleLogSpy: jest.SpyInstance;
  let consoleDebugSpy: jest.SpyInstance;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    profileCacheInvalidator = new ProfileCacheInvalidator(mockProfileService, mockProfileRepository);
    
    // Spy on console methods to verify logging
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    // Clear mocks and stop any running intervals
    jest.clearAllMocks();
    profileCacheInvalidator.stop();
  });

  describe('constructor', () => {
    it('should create an instance with profile service and repository', () => {
      expect(profileCacheInvalidator).toBeDefined();
    });
  });

  describe('start', () => {
    it('should start the invalidation interval', () => {
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      
      profileCacheInvalidator.start(1000);
      
      expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 1000);
      expect(consoleLogSpy).toHaveBeenCalledWith('Starting Profile Cache Invalidator with interval 1000ms');
    });

    it('should warn if already started', () => {
      profileCacheInvalidator.start(1000);
      // Clear previous calls to isolate this test
      (consoleLogSpy as jest.Mock).mockClear();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      profileCacheInvalidator.start(1000);
      
      expect(consoleWarnSpy).toHaveBeenCalledWith('Profile Cache Invalidator is already running');
    });
  });

  describe('stop', () => {
    it('should stop the invalidation interval', () => {
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
      
      profileCacheInvalidator.start(1000);
      profileCacheInvalidator.stop();
      
      expect(clearIntervalSpy).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith('Profile Cache Invalidator stopped');
    });

    it('should do nothing if not started', () => {
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
      
      profileCacheInvalidator.stop();
      
      expect(clearIntervalSpy).not.toHaveBeenCalled();
    });
  });

  describe('invalidateCache', () => {
    it('should invalidate cache successfully', async () => {
      const mockProfiles = [
        { id: 'profile1', userId: 'user1', handle: 'user1', updatedAt: new Date() },
        { id: 'profile2', userId: 'user2', handle: 'user2', updatedAt: new Date() }
      ];
      
      (mockProfileRepository.findAll as jest.Mock).mockResolvedValue(mockProfiles);
      
      // Call the private method through reflection
      const invalidateCacheMethod = (profileCacheInvalidator as any).invalidateCache;
      await invalidateCacheMethod.call(profileCacheInvalidator);
      
      expect(mockProfileRepository.findAll).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith('Found 2 recently updated profiles to invalidate');
    });

    it('should handle errors during cache invalidation', async () => {
      (mockProfileRepository.findAll as jest.Mock).mockRejectedValue(new Error('Database error'));
      
      // Call the private method through reflection
      const invalidateCacheMethod = (profileCacheInvalidator as any).invalidateCache;
      
      await expect(invalidateCacheMethod.call(profileCacheInvalidator)).rejects.toThrow('Database error');
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error during cache invalidation', expect.any(Error));
    });
  });

  describe('getRecentlyUpdatedProfiles', () => {
    it('should filter profiles updated since a specific date', async () => {
      const cutoffDate = new Date(Date.now() - 30 * 60 * 1000); // 30 minutes ago
      const mockProfiles = [
        { id: 'profile1', userId: 'user1', updatedAt: new Date() }, // Recent
        { id: 'profile2', userId: 'user2', updatedAt: new Date(Date.now() - 60 * 60 * 1000) } // Old
      ];
      
      (mockProfileRepository.findAll as jest.Mock).mockResolvedValue(mockProfiles);
      
      // Call the private method through reflection
      const getRecentlyUpdatedProfilesMethod = (profileCacheInvalidator as any).getRecentlyUpdatedProfiles;
      const result = await getRecentlyUpdatedProfilesMethod.call(profileCacheInvalidator, cutoffDate);
      
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('profile1');
    });
  });
});