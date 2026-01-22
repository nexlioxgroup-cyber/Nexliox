import { UserSettingsService } from '../../src/application/services/UserSettingsService';
import { UserSettings } from '../../src/domain/models/UserSettings';
import { ConsentAudit } from '../../src/domain/models/ConsentAudit';
import { RedisClient } from '../../src/infrastructure/redis-client';

// Mock repositories
const mockUserSettingsRepository = {
  findByUserId: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

const mockConsentAuditRepository = {
  findByUserId: jest.fn(),
  create: jest.fn(),
  deleteByUserId: jest.fn()
};

// Mock Redis client
const mockRedisClient = {
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  exists: jest.fn()
};

describe('UserSettingsService - Comprehensive Tests', () => {
  let userSettingsService: UserSettingsService;

  beforeEach(() => {
    userSettingsService = new UserSettingsService(
      mockUserSettingsRepository as any,
      mockConsentAuditRepository as any,
      mockRedisClient as any
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('getUserSettings', () => {
    it('should return user settings from cache when available', async () => {
      const userId = 'user-123';
      const mockSettings = new UserSettings(
        userId,
        { search_visibility: true, feed_visibility: 'public', ad_personalization: true, data_sharing: false },
        { email: { marketing: true, updates: true, security: true }, push: { messages: true, mentions: true, comments: true } },
        { personalized_ads: true, third_party_sharing: false },
        {},
        {},
        { privacy_policy: new Date(), terms_of_service: new Date(), ad_personalization: new Date(), data_sharing: new Date() },
        new Date(),
        new Date()
      );
      
      mockRedisClient.get.mockResolvedValue(JSON.stringify(mockSettings));
      
      const result = await userSettingsService.getUserSettings(userId);
      
      // Note: The result from Redis will be a plain object, not a UserSettings instance
      expect(result).toBeDefined();
      expect(result?.user_id).toBe(userId);
      expect(mockRedisClient.get).toHaveBeenCalledWith(`user_settings:${userId}`);
      expect(mockUserSettingsRepository.findByUserId).not.toHaveBeenCalled();
    });

    it('should return user settings from database when not in cache', async () => {
      const userId = 'user-123';
      const mockSettings = new UserSettings(
        userId,
        { search_visibility: true, feed_visibility: 'public', ad_personalization: true, data_sharing: false },
        { email: { marketing: true, updates: true, security: true }, push: { messages: true, mentions: true, comments: true } },
        { personalized_ads: true, third_party_sharing: false },
        {},
        {},
        { privacy_policy: new Date(), terms_of_service: new Date(), ad_personalization: new Date(), data_sharing: new Date() },
        new Date(),
        new Date()
      );
      
      mockRedisClient.get.mockResolvedValue(null);
      mockUserSettingsRepository.findByUserId.mockResolvedValue(mockSettings);
      mockRedisClient.set.mockResolvedValue('OK');
      
      const result = await userSettingsService.getUserSettings(userId);
      
      // Note: The result will be a UserSettings instance from the repository
      expect(result).toBeDefined();
      expect(result?.user_id).toBe(userId);
      expect(mockRedisClient.get).toHaveBeenCalledWith(`user_settings:${userId}`);
      expect(mockUserSettingsRepository.findByUserId).toHaveBeenCalledWith(userId);
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        `user_settings:${userId}`, 
        JSON.stringify(mockSettings), 
        60
      );
    });
  });

  describe('updateUserPrivacy', () => {
    it('should update user privacy settings and track opt-outs', async () => {
      const userId = 'user-123';
      const privacy = { 
        search_visibility: false, 
        feed_visibility: 'public' as const, 
        ad_personalization: false, 
        data_sharing: false 
      };
      
      const mockSettings = new UserSettings(
        userId,
        privacy,
        { email: { marketing: true, updates: true, security: true }, push: { messages: true, mentions: true, comments: true } },
        { personalized_ads: true, third_party_sharing: false },
        {},
        {},
        { privacy_policy: new Date(), terms_of_service: new Date(), ad_personalization: new Date(), data_sharing: new Date() },
        new Date(),
        new Date()
      );
      
      mockUserSettingsRepository.findByUserId.mockResolvedValue(mockSettings);
      mockUserSettingsRepository.update.mockResolvedValue(mockSettings);
      mockConsentAuditRepository.create.mockResolvedValue(new ConsentAudit('audit-123', userId, 'privacy_updated', {}, new Date()));
      mockRedisClient.del.mockResolvedValue(1);
      mockRedisClient.set.mockResolvedValue('OK');
      
      const result = await userSettingsService.updateUserPrivacy(userId, privacy);
      
      expect(result).toEqual(mockSettings);
      expect(mockUserSettingsRepository.update).toHaveBeenCalled();
      expect(mockRedisClient.del).toHaveBeenCalledWith(`user_settings:${userId}`);
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        expect.stringContaining('metric:privacy.opt_out.'),
        expect.any(String),
        86400
      );
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        expect.stringContaining('metric:settings.update.rate'),
        expect.any(String),
        86400
      );
    });
  });

  describe('getFeatureFlags', () => {
    it('should return feature flags from cache when available', async () => {
      const userId = 'user-123';
      const mockFlags = { new_feature: true, beta_feature: false };
      
      mockRedisClient.get.mockResolvedValue(JSON.stringify(mockFlags));
      
      const result = await userSettingsService.getFeatureFlags(userId);
      
      expect(result).toEqual(mockFlags);
      expect(mockRedisClient.get).toHaveBeenCalledWith(`feature_flags:${userId}`);
    });

    it('should return feature flags from database when not in cache', async () => {
      const userId = 'user-123';
      const mockSettings = new UserSettings(
        userId,
        { search_visibility: true, feed_visibility: 'public', ad_personalization: true, data_sharing: false },
        { email: { marketing: true, updates: true, security: true }, push: { messages: true, mentions: true, comments: true } },
        { personalized_ads: true, third_party_sharing: false },
        { new_feature: true, beta_feature: false },
        {},
        { privacy_policy: new Date(), terms_of_service: new Date(), ad_personalization: new Date(), data_sharing: new Date() },
        new Date(),
        new Date()
      );
      
      mockRedisClient.get.mockResolvedValue(null);
      mockUserSettingsRepository.findByUserId.mockResolvedValue(mockSettings);
      mockRedisClient.set.mockResolvedValue('OK');
      
      const result = await userSettingsService.getFeatureFlags(userId);
      
      expect(result).toEqual({ new_feature: true, beta_feature: false });
      expect(mockRedisClient.get).toHaveBeenCalledWith(`feature_flags:${userId}`);
      expect(mockUserSettingsRepository.findByUserId).toHaveBeenCalledWith(userId);
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        `feature_flags:${userId}`, 
        JSON.stringify({ new_feature: true, beta_feature: false }), 
        300
      );
    });
  });

  describe('evaluateFeatureFlag', () => {
    it('should return user-specific flag value when available', async () => {
      const userId = 'user-123';
      const flagName = 'new_feature';
      const userFlagValue = true;
      
      const mockFlags = { new_feature: userFlagValue, beta_feature: false };
      mockRedisClient.get.mockResolvedValue(JSON.stringify(mockFlags));
      
      const result = await userSettingsService.evaluateFeatureFlag(userId, flagName, false);
      
      expect(result).toBe(userFlagValue);
    });

    it('should return global flag value when user flag not set', async () => {
      const userId = 'user-123';
      const flagName = 'new_feature';
      const globalFlagValue = true;
      
      // Mock the sequence of Redis calls:
      // 1. First call: get feature_flags cache (should return null)
      // 2. Second call: get user_settings cache (should return null)
      // 3. Third call: get global_flag (should return the global value)
      let callCount = 0;
      mockRedisClient.get.mockImplementation(async (key: string) => {
        callCount++;
        if (callCount === 1 && key === `feature_flags:${userId}`) {
          return null;
        } else if (callCount === 2 && key === `user_settings:${userId}`) {
          return null;
        } else if (callCount === 3 && key === `global_flag:${flagName}`) {
          return JSON.stringify(globalFlagValue);
        }
        return null;
      });
      
      // Mock user settings repository to return a user settings object
      mockUserSettingsRepository.findByUserId.mockResolvedValue({
        user_id: userId,
        privacy: {
          search_visibility: true,
          feed_visibility: 'public',
          ad_personalization: true,
          data_sharing: false
        },
        notifications: {
          email: {
            marketing: true,
            updates: true,
            security: true
          },
          push: {
            messages: true,
            mentions: true,
            comments: true
          }
        },
        ad_prefs: {
          personalized_ads: true,
          third_party_sharing: false
        },
        feature_flags: {}, // Empty feature flags to trigger global flag check
        connected_accounts: {},
        consent_timestamps: {
          privacy_policy: new Date(),
          terms_of_service: new Date(),
          ad_personalization: new Date(),
          data_sharing: new Date()
        },
        created_at: new Date(),
        updated_at: new Date()
      });
      
      const result = await userSettingsService.evaluateFeatureFlag(userId, flagName, false);
      
      expect(result).toBe(true);
      // Check that we called Redis with the expected keys
      expect(mockRedisClient.get).toHaveBeenCalledWith(`feature_flags:${userId}`);
      expect(mockRedisClient.get).toHaveBeenCalledWith(`global_flag:${flagName}`);
    });

    it('should return default value when neither user nor global flag is set', async () => {
      const userId = 'user-123';
      const flagName = 'new_feature';
      const defaultValue = false;
      
      // Mock the sequence of Redis calls:
      // 1. First call: get feature_flags cache (should return null)
      // 2. Second call: get user_settings cache (should return null)
      // 3. Third call: get global_flag (should return null)
      let callCount = 0;
      mockRedisClient.get.mockImplementation(async (key: string) => {
        callCount++;
        if (callCount === 1 && key === `feature_flags:${userId}`) {
          return null;
        } else if (callCount === 2 && key === `user_settings:${userId}`) {
          return null;
        } else if (callCount === 3 && key === `global_flag:${flagName}`) {
          return null;
        }
        return null;
      });
      
      // Mock user settings repository to return a user settings object
      mockUserSettingsRepository.findByUserId.mockResolvedValue({
        user_id: userId,
        privacy: {
          search_visibility: true,
          feed_visibility: 'public',
          ad_personalization: true,
          data_sharing: false
        },
        notifications: {
          email: {
            marketing: true,
            updates: true,
            security: true
          },
          push: {
            messages: true,
            mentions: true,
            comments: true
          }
        },
        ad_prefs: {
          personalized_ads: true,
          third_party_sharing: false
        },
        feature_flags: {}, // Empty feature flags to trigger default value
        connected_accounts: {},
        consent_timestamps: {
          privacy_policy: new Date(),
          terms_of_service: new Date(),
          ad_personalization: new Date(),
          data_sharing: new Date()
        },
        created_at: new Date(),
        updated_at: new Date()
      });
      
      const result = await userSettingsService.evaluateFeatureFlag(userId, flagName, defaultValue);
      
      expect(result).toBe(false);
    });
  });

  describe('setGlobalFeatureFlag', () => {
    it('should set a global feature flag', async () => {
      const flagName = 'new_feature';
      const value = true;
      
      mockRedisClient.set.mockResolvedValue('OK');
      
      await userSettingsService.setGlobalFeatureFlag(flagName, value);
      
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        `global_flag:${flagName}`, 
        JSON.stringify(value), 
        undefined
      );
    });

    it('should throw error when setting global feature flag fails', async () => {
      const flagName = 'new_feature';
      const value = true;
      
      mockRedisClient.set.mockRejectedValue(new Error('Redis error'));
      
      await expect(userSettingsService.setGlobalFeatureFlag(flagName, value)).rejects.toThrow('Redis error');
    });
  });
});