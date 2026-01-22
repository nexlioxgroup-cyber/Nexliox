import { ProfileMetricsSnapshotter } from '../../src/background-jobs/ProfileMetricsSnapshotter';
import { ProfileService } from '../../src/application/services/ProfileService';
import { ProfileRepository } from '../../src/domain/repositories/ProfileRepository';

// Mock implementations
const mockProfileService = {} as unknown as ProfileService;

const mockProfileRepository = {
  findAll: jest.fn(),
  getFollowers: jest.fn(),
  getFollowing: jest.fn(),
  update: jest.fn(),
} as unknown as ProfileRepository;

describe('ProfileMetricsSnapshotter', () => {
  let profileMetricsSnapshotter: ProfileMetricsSnapshotter;
  let consoleLogSpy: jest.SpyInstance;
  let consoleDebugSpy: jest.SpyInstance;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    profileMetricsSnapshotter = new ProfileMetricsSnapshotter(mockProfileService, mockProfileRepository);
    
    // Spy on console methods to verify logging
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    // Clear mocks and stop any running intervals
    jest.clearAllMocks();
    profileMetricsSnapshotter.stop();
  });

  describe('constructor', () => {
    it('should create an instance with profile service and repository', () => {
      expect(profileMetricsSnapshotter).toBeDefined();
    });
  });

  describe('start', () => {
    it('should start the snapshot interval', () => {
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      
      profileMetricsSnapshotter.start(1000);
      
      expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 1000);
      expect(consoleLogSpy).toHaveBeenCalledWith('Starting Profile Metrics Snapshotter with interval 1000ms');
    });

    it('should warn if already started', () => {
      profileMetricsSnapshotter.start(1000);
      // Clear previous calls to isolate this test
      (consoleLogSpy as jest.Mock).mockClear();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      profileMetricsSnapshotter.start(1000);
      
      expect(consoleWarnSpy).toHaveBeenCalledWith('Profile Metrics Snapshotter is already running');
    });
  });

  describe('stop', () => {
    it('should stop the snapshot interval', () => {
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
      
      profileMetricsSnapshotter.start(1000);
      profileMetricsSnapshotter.stop();
      
      expect(clearIntervalSpy).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith('Profile Metrics Snapshotter stopped');
    });

    it('should do nothing if not started', () => {
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
      
      profileMetricsSnapshotter.stop();
      
      expect(clearIntervalSpy).not.toHaveBeenCalled();
    });
  });

  describe('takeSnapshots', () => {
    it('should take snapshots successfully', async () => {
      const mockProfiles = [
        { id: 'profile1', userId: 'user1' },
        { id: 'profile2', userId: 'user2' }
      ];
      
      const mockFollowers = [{ id: 'follow1' }, { id: 'follow2' }];
      const mockFollowing = [{ id: 'following1' }];
      
      (mockProfileRepository.findAll as jest.Mock).mockResolvedValue(mockProfiles);
      (mockProfileRepository.getFollowers as jest.Mock).mockResolvedValue(mockFollowers);
      (mockProfileRepository.getFollowing as jest.Mock).mockResolvedValue(mockFollowing);
      (mockProfileRepository.update as jest.Mock).mockResolvedValue({});
      
      // Call the private method through reflection
      const takeSnapshotsMethod = (profileMetricsSnapshotter as any).takeSnapshots;
      await takeSnapshotsMethod.call(profileMetricsSnapshotter);
      
      expect(mockProfileRepository.findAll).toHaveBeenCalled();
      expect(mockProfileRepository.getFollowers).toHaveBeenCalledTimes(2);
      expect(mockProfileRepository.getFollowing).toHaveBeenCalledTimes(2);
      expect(mockProfileRepository.update).toHaveBeenCalledTimes(2);
      expect(consoleLogSpy).toHaveBeenCalledWith('Profile metrics snapshots completed. Processed 2 profiles');
    });

    it('should handle errors during snapshot taking', async () => {
      (mockProfileRepository.findAll as jest.Mock).mockRejectedValue(new Error('Database error'));
      
      // Call the private method through reflection
      const takeSnapshotsMethod = (profileMetricsSnapshotter as any).takeSnapshots;
      
      await expect(takeSnapshotsMethod.call(profileMetricsSnapshotter)).rejects.toThrow('Database error');
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error during profile metrics snapshots', expect.any(Error));
    });

    it('should continue processing other profiles if one fails', async () => {
      const mockProfiles = [
        { id: 'profile1', userId: 'user1' },
        { id: 'profile2', userId: 'user2' }
      ];
      
      const mockFollowers = [{ id: 'follow1' }];
      const mockFollowing = [{ id: 'following1' }];
      
      (mockProfileRepository.findAll as jest.Mock).mockResolvedValue(mockProfiles);
      (mockProfileRepository.getFollowers as jest.Mock).mockResolvedValue(mockFollowers);
      (mockProfileRepository.getFollowing as jest.Mock).mockResolvedValue(mockFollowing);
      (mockProfileRepository.update as jest.Mock)
        .mockResolvedValueOnce({})
        .mockRejectedValueOnce(new Error('Update failed'));
      
      // Call the private method through reflection
      const takeSnapshotsMethod = (profileMetricsSnapshotter as any).takeSnapshots;
      await takeSnapshotsMethod.call(profileMetricsSnapshotter);
      
      expect(mockProfileRepository.findAll).toHaveBeenCalled();
      expect(mockProfileRepository.update).toHaveBeenCalledTimes(2);
      expect(consoleLogSpy).toHaveBeenCalledWith('Taking metrics snapshots for 2 profiles');
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error taking snapshot for profile profile2', expect.any(Error));
    });
  });

  describe('calculateProfileMetrics', () => {
    it('should calculate profile metrics correctly', async () => {
      const mockProfile = {
        id: 'profile1',
        userId: 'user1',
        metricsSnapshot: { postsCount: 5 }
      };
      
      const mockFollowers = [{ id: 'follow1' }, { id: 'follow2' }, { id: 'follow3' }]; // 3 followers
      const mockFollowing = [{ id: 'following1' }, { id: 'following2' }]; // 2 following
      
      (mockProfileRepository.getFollowers as jest.Mock).mockResolvedValue(mockFollowers);
      (mockProfileRepository.getFollowing as jest.Mock).mockResolvedValue(mockFollowing);
      
      // Call the private method through reflection
      const calculateProfileMetricsMethod = (profileMetricsSnapshotter as any).calculateProfileMetrics;
      const result = await calculateProfileMetricsMethod.call(profileMetricsSnapshotter, mockProfile);
      
      expect(result).toEqual({
        followersCount: 3,
        followingCount: 2,
        postsCount: 5,
        reputationScore: 11.7 // min(100, 3*0.5 + 2*0.1 + 5*2) = min(100, 1.5 + 0.2 + 10) = min(100, 11.7) = 11.7
      });
    });

    it('should calculate reputation score with a maximum of 100', async () => {
      const mockProfile = {
        id: 'profile1',
        userId: 'user1',
        metricsSnapshot: { postsCount: 100 }
      };
      
      const mockFollowers = Array(100).fill({ id: 'follow' }); // 100 followers
      const mockFollowing = Array(50).fill({ id: 'following' }); // 50 following
      
      (mockProfileRepository.getFollowers as jest.Mock).mockResolvedValue(mockFollowers);
      (mockProfileRepository.getFollowing as jest.Mock).mockResolvedValue(mockFollowing);
      
      // Call the private method through reflection
      const calculateProfileMetricsMethod = (profileMetricsSnapshotter as any).calculateProfileMetrics;
      const result = await calculateProfileMetricsMethod.call(profileMetricsSnapshotter, mockProfile);
      
      expect(result.reputationScore).toBe(100); // Should be capped at 100
    });
  });
});