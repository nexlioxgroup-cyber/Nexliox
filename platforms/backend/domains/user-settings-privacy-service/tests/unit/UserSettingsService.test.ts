import { UserSettingsService } from '../../src/application/services/UserSettingsService';
import { UserSettings } from '../../src/domain/models/UserSettings';
import { ConsentAudit } from '../../src/domain/models/ConsentAudit';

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

describe('UserSettingsService', () => {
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
    it('should return user settings when found', async () => {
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
      
      mockUserSettingsRepository.findByUserId.mockResolvedValue(mockSettings);
      
      const result = await userSettingsService.getUserSettings(userId);
      
      expect(result).toEqual(mockSettings);
      expect(mockUserSettingsRepository.findByUserId).toHaveBeenCalledWith(userId);
    });

    it('should return null when user settings not found', async () => {
      const userId = 'user-123';
      
      mockUserSettingsRepository.findByUserId.mockResolvedValue(null);
      
      const result = await userSettingsService.getUserSettings(userId);
      
      expect(result).toBeNull();
      expect(mockUserSettingsRepository.findByUserId).toHaveBeenCalledWith(userId);
    });
  });

  describe('createUserSettings', () => {
    it('should create user settings with default values', async () => {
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
      
      mockUserSettingsRepository.create.mockResolvedValue(mockSettings);
      mockConsentAuditRepository.create.mockResolvedValue(new ConsentAudit('audit-123', userId, 'settings_created', {}, new Date()));
      
      const result = await userSettingsService.createUserSettings(userId);
      
      expect(result).toEqual(mockSettings);
      expect(mockUserSettingsRepository.create).toHaveBeenCalled();
      expect(mockConsentAuditRepository.create).toHaveBeenCalled();
    });
  });
});