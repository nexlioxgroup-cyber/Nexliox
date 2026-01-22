import { UserSettingsService } from '../../src/application/services/UserSettingsService';
import { TokenEncryptionService } from '../../src/infrastructure/security/TokenEncryptionService';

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
  exists: jest.fn(),
  publish: jest.fn()
};

describe('UserSettingsService - Encryption Tests', () => {
  let userSettingsService: UserSettingsService;
  let tokenEncryptionService: TokenEncryptionService;

  beforeEach(() => {
    tokenEncryptionService = new TokenEncryptionService('test-encryption-key-32-chars!');
    userSettingsService = new UserSettingsService(
      mockUserSettingsRepository as any,
      mockConsentAuditRepository as any,
      mockRedisClient as any,
      tokenEncryptionService
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('linkAccount', () => {
    it('should encrypt OAuth token using TokenEncryptionService', async () => {
      const userId = 'user-123';
      const provider = 'google';
      const account = {
        account_id: 'account-456',
        token: 'oauth-access-token',
        expires_at: new Date(Date.now() + 3600000),
        scopes: ['read', 'write']
      };
      
      const mockSettings = {
        user_id: userId,
        privacy: {},
        notifications: {},
        ad_prefs: {},
        feature_flags: {},
        connected_accounts: {},
        consent_timestamps: {},
        created_at: new Date(),
        updated_at: new Date(),
        linkAccount: jest.fn(),
        unlinkAccount: jest.fn(),
        updatePrivacy: jest.fn(),
        updateNotifications: jest.fn(),
        updateAdPreferences: jest.fn(),
        updateFeatureFlags: jest.fn(),
        updateConsentTimestamp: jest.fn(),
        markAccountRequiresReauth: jest.fn(),
        getSafeAccountInfo: jest.fn()
      };
      
      mockUserSettingsRepository.findByUserId.mockResolvedValue(mockSettings);
      mockUserSettingsRepository.update.mockResolvedValue(mockSettings);
      mockConsentAuditRepository.create.mockResolvedValue({});
      mockRedisClient.del.mockResolvedValue('OK');
      
      await userSettingsService.linkAccount(userId, provider, account);
      
      // Verify that linkAccount was called with encrypted token
      expect(mockSettings.linkAccount).toHaveBeenCalledWith(provider, expect.objectContaining({
        provider,
        account_id: account.account_id,
        encrypted_token: expect.objectContaining({
          ciphertext: expect.any(String),
          nonce: expect.any(String),
          tag: expect.any(String),
          algorithm: 'aes-256-gcm'
        }),
        expires_at: account.expires_at,
        connected_at: expect.any(Date),
        last_verified: expect.any(Date),
        requires_reauth: false,
        scopes: account.scopes
      }));
      
      // Verify that plaintext token was removed
      expect(mockSettings.linkAccount).not.toHaveBeenCalledWith(provider, expect.objectContaining({
        token: expect.anything()
      }));
    });

    it('should handle encryption errors gracefully', async () => {
      const userId = 'user-123';
      const provider = 'google';
      const account = {
        account_id: 'account-456',
        token: 'oauth-access-token',
        expires_at: new Date(Date.now() + 3600000),
        scopes: ['read', 'write']
      };
      
      // Create a token encryption service that throws errors
      const faultyEncryptionService = {
        encryptToken: jest.fn().mockImplementation(() => {
          throw new Error('Encryption failed');
        })
      };
      
      const userServiceWithFaultyEncryption = new UserSettingsService(
        mockUserSettingsRepository as any,
        mockConsentAuditRepository as any,
        mockRedisClient as any,
        faultyEncryptionService as any
      );
      
      const mockSettings = {
        user_id: userId,
        privacy: {},
        notifications: {},
        ad_prefs: {},
        feature_flags: {},
        connected_accounts: {},
        consent_timestamps: {},
        created_at: new Date(),
        updated_at: new Date(),
        linkAccount: jest.fn(),
        unlinkAccount: jest.fn(),
        updatePrivacy: jest.fn(),
        updateNotifications: jest.fn(),
        updateAdPreferences: jest.fn(),
        updateFeatureFlags: jest.fn(),
        updateConsentTimestamp: jest.fn(),
        markAccountRequiresReauth: jest.fn(),
        getSafeAccountInfo: jest.fn()
      };
      
      mockUserSettingsRepository.findByUserId.mockResolvedValue(mockSettings);
      mockUserSettingsRepository.update.mockResolvedValue(mockSettings);
      mockConsentAuditRepository.create.mockResolvedValue({});
      mockRedisClient.del.mockResolvedValue('OK');
      
      await userServiceWithFaultyEncryption.linkAccount(userId, provider, account);
      
      // Verify that linkAccount was called without token or encrypted_token
      expect(mockSettings.linkAccount).toHaveBeenCalledWith(provider, expect.objectContaining({
        provider,
        account_id: account.account_id,
        expires_at: account.expires_at,
        connected_at: expect.any(Date),
        last_verified: expect.any(Date),
        requires_reauth: false,
        scopes: account.scopes
      }));
      
      // Verify that both token and encrypted_token were removed
      expect(mockSettings.linkAccount).not.toHaveBeenCalledWith(provider, expect.objectContaining({
        token: expect.anything()
      }));
      expect(mockSettings.linkAccount).not.toHaveBeenCalledWith(provider, expect.objectContaining({
        encrypted_token: expect.anything()
      }));
    });
  });

  describe('TokenEncryptionService', () => {
    it('should encrypt and decrypt token correctly', () => {
      const plainToken = 'oauth-access-token-123';
      
      const encrypted = tokenEncryptionService.encryptToken(plainToken);
      const decrypted = tokenEncryptionService.decryptToken(encrypted);
      
      expect(decrypted).toBe(plainToken);
      expect(encrypted).toEqual(expect.objectContaining({
        ciphertext: expect.any(String),
        nonce: expect.any(String),
        tag: expect.any(String),
        algorithm: 'aes-256-gcm'
      }));
    });

    it('should verify token integrity', () => {
      const plainToken = 'oauth-access-token-123';
      
      const encrypted = tokenEncryptionService.encryptToken(plainToken);
      const isValid = tokenEncryptionService.verifyTokenIntegrity(encrypted);
      
      expect(isValid).toBe(true);
    });

    it('should reject tampered tokens', () => {
      const plainToken = 'oauth-access-token-123';
      
      const encrypted = tokenEncryptionService.encryptToken(plainToken);
      encrypted.ciphertext = 'tampered-' + encrypted.ciphertext;
      
      expect(() => {
        tokenEncryptionService.decryptToken(encrypted);
      }).toThrow('Token decryption failed: authentication tag verification failed');
      
      const isValid = tokenEncryptionService.verifyTokenIntegrity(encrypted);
      expect(isValid).toBe(false);
    });
  });
});