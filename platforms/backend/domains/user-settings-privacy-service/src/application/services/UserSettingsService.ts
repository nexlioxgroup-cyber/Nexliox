/**
 * User Settings Application Service
 */

import { UserSettings, PrivacySettings, NotificationPreferences, AdPreferences, ConsentTimestamps, ConnectedAccount } from '../../domain/models/UserSettings';
import { UserSettingsRepository } from '../../domain/models/UserSettingsRepository';
import { ConsentAudit } from '../../domain/models/ConsentAudit';
import { ConsentAuditRepository } from '../../domain/models/ConsentAuditRepository';
import { RedisClient } from '../../infrastructure/redis-client';
import { TokenEncryptionService } from '../../infrastructure/security/TokenEncryptionService';
import { KafkaService } from '../../infrastructure/services/KafkaService';
import { PrivacyEnforcementService } from './PrivacyEnforcementService';

export class UserSettingsService {
  private readonly FEATURE_FLAGS_CACHE_TTL = 300; // 5 minutes
  private readonly SETTINGS_CACHE_TTL = 60; // 1 minute

  constructor(
    private readonly userSettingsRepository: UserSettingsRepository,
    private readonly consentAuditRepository: ConsentAuditRepository,
    private readonly redisClient: RedisClient,
    private readonly privacyEnforcementService: PrivacyEnforcementService,
    private readonly tokenEncryptionService?: TokenEncryptionService,
    private readonly kafkaService?: KafkaService
  ) {}

  /**
   * Get user settings by user ID
   * @param userId User ID
   * @returns User settings or null if not found
   */
  async getUserSettings(userId: string): Promise<UserSettings | null> {
    // Try to get from cache first
    try {
      const cacheKey = `user_settings:${userId}`;
      const cachedSettings = await this.redisClient.get(cacheKey);
      
      if (cachedSettings) {
        return JSON.parse(cachedSettings);
      }
    } catch (error) {
      // If cache fails, continue with database lookup
      console.warn('Failed to get user settings from cache:', error);
    }
    
    // Get from database
    const settings = await this.userSettingsRepository.findByUserId(userId);
    
    // Cache the result
    if (settings) {
      try {
        const cacheKey = `user_settings:${userId}`;
        await this.redisClient.set(cacheKey, JSON.stringify(settings), this.SETTINGS_CACHE_TTL);
      } catch (error) {
        console.warn('Failed to cache user settings:', error);
      }
    }
    
    return settings;
  }

  /**
   * Create user settings for a new user
   * @param userId User ID
   * @returns Created user settings
   */
  async createUserSettings(userId: string): Promise<UserSettings> {
    // Set default privacy settings
    const defaultPrivacy: PrivacySettings = {
      search_visibility: true,
      profile_visibility: 'public',
      feed_visibility: 'public',
      invisible_mode: false,
      zero_algorithm_mode: false,
      allow_direct_messages: true,
      allow_comments: true,
      allow_mentions: true,
      share_location: false,
      show_in_local_discovery: true,
      allow_media_download: false,
      enable_watermarking: true,
      allow_screenshots: false,
      anti_screenshot_mode: false,
      allow_behavioral_tracking: true,
      allow_ai_analysis: true,
      ai_learning_permissions: {
        content: true,
        behavior: true,
        preferences: true,
        interactions: true,
      },
      allow_personalization: true,
      allow_auto_posting: true,
      temporary_identities_enabled: false,
      temporary_identity_duration: 24,
      kyc_vault_enabled: false,
      ad_personalization: true,
      data_sharing: false
    };

    // Set default notification preferences
    const defaultNotifications: NotificationPreferences = {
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
    };

    // Set default ad preferences
    const defaultAdPrefs: AdPreferences = {
      personalized_ads: true,
      third_party_sharing: false
    };

    // Set default consent timestamps
    const now = new Date();
    const defaultConsentTimestamps: ConsentTimestamps = {
      privacy_policy: now,
      terms_of_service: now,
      ad_personalization: now,
      data_sharing: now
    };

    const settings = new UserSettings(
      userId,
      defaultPrivacy,
      defaultNotifications,
      defaultAdPrefs,
      {},
      {},
      defaultConsentTimestamps,
      now,
      now
    );

    // Record consent for default settings
    const consentAudit = new ConsentAudit(
      this.generateId(),
      userId,
      'settings_created',
      { privacy: defaultPrivacy, notifications: defaultNotifications, ad_prefs: defaultAdPrefs },
      now
    );

    await this.consentAuditRepository.create(consentAudit);

    const createdSettings = await this.userSettingsRepository.create(settings);
    
    // Cache the result
    try {
      const cacheKey = `user_settings:${userId}`;
      await this.redisClient.set(cacheKey, JSON.stringify(createdSettings), this.SETTINGS_CACHE_TTL);
    } catch (error) {
      console.warn('Failed to cache user settings:', error);
    }

    return createdSettings;
  }

  /**
   * Update user privacy settings
   * @param userId User ID
   * @param privacy New privacy settings
   * @returns Updated user settings
   */
  async updateUserPrivacy(userId: string, privacy: PrivacySettings): Promise<UserSettings> {
    let settings = await this.userSettingsRepository.findByUserId(userId);
    
    if (!settings) {
      settings = await this.createUserSettings(userId);
    }

    settings.updatePrivacy(privacy);

    // Track privacy opt-outs
    if (privacy.data_sharing === false) {
      await this.trackPrivacyOptOut(userId, 'data_sharing');
    }
    if (privacy.ad_personalization === false) {
      await this.trackPrivacyOptOut(userId, 'ad_personalization');
    }
    if (privacy.search_visibility === false) {
      await this.trackPrivacyOptOut(userId, 'search_visibility');
    }

    // Record consent for privacy settings update
    const consentAudit = new ConsentAudit(
      this.generateId(),
      userId,
      'privacy_updated',
      { privacy },
      new Date()
    );

    await this.consentAuditRepository.create(consentAudit);

    const updatedSettings = await this.userSettingsRepository.update(settings);
    
    // Track settings update metric
    await this.trackMetric('settings.update.rate');

    // Enforce privacy settings immediately (FR-P3: Immediate Permission Enforcement)
    await this.privacyEnforcementService.enforcePrivacySettings(userId, privacy);

    // Publish update event for downstream propagation
    await this.publishSettingsUpdate(userId, 'privacy_updated', { privacy });

    // Invalidate cache
    try {
      const cacheKey = `user_settings:${userId}`;
      await this.redisClient.del(cacheKey);
    } catch (error) {
      console.warn('Failed to invalidate user settings cache:', error);
    }

    return updatedSettings;
  }


  private async publishSettingsUpdate(userId: string, event: string, payload: any): Promise<void> {
    try {
      const message = JSON.stringify({ user_id: userId, event, payload, timestamp: new Date().toISOString() });
      await this.redisClient.publish('user_settings_updates', message);
      if (this.kafkaService) {
        await this.kafkaService.publish('user-settings-updates', message);
      }
    } catch (err) {
      console.warn('Failed to publish settings update for', userId, err);
    }
  }

  /**
   * Update user notification preferences
   * @param userId User ID
   * @param notifications New notification preferences
   * @returns Updated user settings
   */
  async updateUserNotifications(userId: string, notifications: NotificationPreferences): Promise<UserSettings> {
    let settings = await this.userSettingsRepository.findByUserId(userId);
    
    if (!settings) {
      settings = await this.createUserSettings(userId);
    }

    settings.updateNotifications(notifications);

    // Record consent for notification preferences update
    const consentAudit = new ConsentAudit(
      this.generateId(),
      userId,
      'notifications_updated',
      { notifications },
      new Date()
    );

    await this.consentAuditRepository.create(consentAudit);

    const updatedSettings = await this.userSettingsRepository.update(settings);
    
    // Publish update event for downstream propagation
    await this.publishSettingsUpdate(userId, 'notifications_updated', { notifications });

    // Invalidate cache
    try {
      const cacheKey = `user_settings:${userId}`;
      await this.redisClient.del(cacheKey);
    } catch (error) {
      console.warn('Failed to invalidate user settings cache:', error);
    }

    return updatedSettings;
  }

  /**
   * Update user ad preferences
   * @param userId User ID
   * @param adPrefs New ad preferences
   * @returns Updated user settings
   */
  async updateUserAdPreferences(userId: string, adPrefs: AdPreferences): Promise<UserSettings> {
    let settings = await this.userSettingsRepository.findByUserId(userId);
    
    if (!settings) {
      settings = await this.createUserSettings(userId);
    }

    settings.updateAdPreferences(adPrefs);

    // Record consent for ad preferences update
    const consentAudit = new ConsentAudit(
      this.generateId(),
      userId,
      'ad_preferences_updated',
      { ad_prefs: adPrefs },
      new Date()
    );

    await this.consentAuditRepository.create(consentAudit);

    const updatedSettings = await this.userSettingsRepository.update(settings);
    
    // Publish update event for downstream propagation
    await this.publishSettingsUpdate(userId, 'ad_preferences_updated', { ad_prefs: adPrefs });

    // Invalidate cache
    try {
      const cacheKey = `user_settings:${userId}`;
      await this.redisClient.del(cacheKey);
    } catch (error) {
      console.warn('Failed to invalidate user settings cache:', error);
    }

    return updatedSettings;
  }

  /**
   * Update user feature flags
   * @param userId User ID
   * @param featureFlags New feature flags
   * @returns Updated user settings
   */
  async updateUserFeatureFlags(userId: string, featureFlags: Record<string, any>): Promise<UserSettings> {
    let settings = await this.userSettingsRepository.findByUserId(userId);
    
    if (!settings) {
      settings = await this.createUserSettings(userId);
    }

    settings.updateFeatureFlags(featureFlags);

    // Record consent for feature flags update
    const consentAudit = new ConsentAudit(
      this.generateId(),
      userId,
      'feature_flags_updated',
      { feature_flags: featureFlags },
      new Date()
    );

    await this.consentAuditRepository.create(consentAudit);

    const updatedSettings = await this.userSettingsRepository.update(settings);
    
    // Invalidate cache
    try {
      const cacheKey = `user_settings:${userId}`;
      await this.redisClient.del(cacheKey);
      
      // Also cache just the feature flags for faster access
      const featureFlagsKey = `feature_flags:${userId}`;
      await this.redisClient.set(featureFlagsKey, JSON.stringify(featureFlags), this.FEATURE_FLAGS_CACHE_TTL);
    } catch (error) {
      console.warn('Failed to invalidate user settings cache:', error);
    }

    // Publish feature-flag change
    await this.publishSettingsUpdate(userId, 'feature_flags_updated', { feature_flags: featureFlags });

    return updatedSettings;
  }

  /**
   * Get feature flags for a user with caching
   * @param userId User ID
   * @returns Feature flags
   */
  async getFeatureFlags(userId: string): Promise<Record<string, any>> {
    // Try to get from cache first
    try {
      const cacheKey = `feature_flags:${userId}`;
      const cachedFlags = await this.redisClient.get(cacheKey);
      
      if (cachedFlags) {
        return JSON.parse(cachedFlags);
      }
    } catch (error) {
      // If cache fails, continue with database lookup
      console.warn('Failed to get feature flags from cache:', error);
    }
    
    // Get user settings and extract feature flags
    const settings = await this.getUserSettings(userId);
    const featureFlags = settings?.feature_flags || {};
    
    // Cache the result
    try {
      const cacheKey = `feature_flags:${userId}`;
      await this.redisClient.set(cacheKey, JSON.stringify(featureFlags), this.FEATURE_FLAGS_CACHE_TTL);
    } catch (error) {
      console.warn('Failed to cache feature flags:', error);
    }
    
    return featureFlags;
  }

  /**
   * Evaluate a feature flag for a user
   * @param userId User ID
   * @param flagName Feature flag name
   * @param defaultValue Default value if flag is not set
   * @returns Evaluated feature flag value
   */
  async evaluateFeatureFlag(userId: string, flagName: string, defaultValue: any = false): Promise<any> {
    const featureFlags = await this.getFeatureFlags(userId);
    const userFlagValue = featureFlags[flagName];
    
    // If user has a specific value for this flag, return it
    if (userFlagValue !== undefined) {
      return userFlagValue;
    }
    
    // Check for global default flag value
    try {
      const globalFlagKey = `global_flag:${flagName}`;
      const globalFlagValue = await this.redisClient.get(globalFlagKey);
      
      if (globalFlagValue !== null) {
        return JSON.parse(globalFlagValue);
      }
    } catch (error) {
      console.warn(`Failed to get global flag value for ${flagName}:`, error);
    }
    
    // Return default value
    return defaultValue;
  }

  /**
   * Set a global feature flag value
   * @param flagName Feature flag name
   * @param value Flag value
   * @param expireTimeInSeconds Optional expiration time
   */
  async setGlobalFeatureFlag(flagName: string, value: any, expireTimeInSeconds?: number): Promise<void> {
    try {
      const globalFlagKey = `global_flag:${flagName}`;
      await this.redisClient.set(globalFlagKey, JSON.stringify(value), expireTimeInSeconds);
    } catch (error) {
      console.warn(`Failed to set global flag value for ${flagName}:`, error);
      throw error;
    }
  }

  /**
   * Link a connected account
   * @param userId User ID
   * @param provider OAuth provider
   * @param account Connected account details
   * @returns Updated user settings
   */
  async linkAccount(userId: string, provider: string, account: any): Promise<UserSettings> {
    let settings = await this.userSettingsRepository.findByUserId(userId);
    
    if (!settings) {
      settings = await this.createUserSettings(userId);
    }

    // Encrypt token at rest if crypto service available
    const storedAccount: ConnectedAccount = {
      provider,
      account_id: account.account_id,
      token: account.token,
      expires_at: account.expires_at ? new Date(account.expires_at) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      connected_at: new Date(),
      last_verified: new Date(),
      requires_reauth: false,
      scopes: account.scopes || []
    };

    // Use encrypted_token field instead of token for secure storage
    if (this.tokenEncryptionService && storedAccount.token) {
      try {
        const encryptedToken = this.tokenEncryptionService.encryptToken(storedAccount.token);
        storedAccount.encrypted_token = encryptedToken;
        // Clear plaintext token
        delete storedAccount.token;
      } catch (err) {
        console.warn('Failed to encrypt connected account token:', err);
        // Fallback: do not store plaintext token
        delete storedAccount.token;
      }
    }

    settings.linkAccount(provider, storedAccount);

    // Record consent for account linking
    const consentAudit = new ConsentAudit(
      this.generateId(),
      userId,
      'account_linked',
      { provider, account_id: account.account_id },
      new Date()
    );

    await this.consentAuditRepository.create(consentAudit);

    const updatedSettings = await this.userSettingsRepository.update(settings);
    
    // Invalidate cache
    try {
      const cacheKey = `user_settings:${userId}`;
      await this.redisClient.del(cacheKey);
    } catch (error) {
      console.warn('Failed to invalidate user settings cache:', error);
    }

    return updatedSettings;
  }

  /**
   * Unlink a connected account
   * @param userId User ID
   * @param provider OAuth provider to unlink
   * @returns Updated user settings
   */
  async unlinkAccount(userId: string, provider: string): Promise<UserSettings> {
    let settings = await this.userSettingsRepository.findByUserId(userId);
    
    if (!settings) {
      settings = await this.createUserSettings(userId);
    }

    settings.unlinkAccount(provider);

    // Record consent for account unlinking
    const consentAudit = new ConsentAudit(
      this.generateId(),
      userId,
      'account_unlinked',
      { provider },
      new Date()
    );

    await this.consentAuditRepository.create(consentAudit);

    const updatedSettings = await this.userSettingsRepository.update(settings);
    
    // Invalidate cache
    try {
      const cacheKey = `user_settings:${userId}`;
      await this.redisClient.del(cacheKey);
    } catch (error) {
      console.warn('Failed to invalidate user settings cache:', error);
    }

    return updatedSettings;
  }

  /**
   * Generate a unique ID
   * @returns Unique ID
   */
  private generateId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Track a metric
   * @param metricName Metric name
   * @param value Metric value
   */
  private async trackMetric(metricName: string, value: number = 1): Promise<void> {
    try {
      const metricKey = `metric:${metricName}`;
      // Increment the metric in Redis
      await this.redisClient.set(metricKey, (parseInt(await this.redisClient.get(metricKey) || '0') + value).toString(), 86400); // 24 hours
    } catch (error) {
      console.warn(`Failed to track metric ${metricName}:`, error);
    }
  }

  /**
   * Track privacy opt-out
   * @param userId User ID
   * @param optOutType Type of opt-out
   */
  private async trackPrivacyOptOut(userId: string, optOutType: string): Promise<void> {
    await this.trackMetric(`privacy.opt_out.${optOutType}`);
    
    // Also track user-specific opt-out
    try {
      const userOptOutKey = `user_opt_out:${userId}:${optOutType}`;
      await this.redisClient.set(userOptOutKey, 'true', 31536000); // 1 year
    } catch (error) {
      console.warn(`Failed to track user opt-out for ${userId}:`, error);
    }
  }
}