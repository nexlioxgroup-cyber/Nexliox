import { UserSettings, PrivacySettings } from '../../domain/models/UserSettings';
import { UserSettingsRepository } from '../../domain/models/UserSettingsRepository';
import { RedisClient } from '../../infrastructure/redis-client';

export class PrivacyEnforcementService {
  constructor(
    private readonly userSettingsRepository: UserSettingsRepository,
    private readonly redisClient: RedisClient,
  ) {}

  /**
   * Enforce privacy settings immediately when they are updated
   * Implements FR-P3: Immediate Permission Enforcement
   */
  async enforcePrivacySettings(userId: string, newPrivacySettings: PrivacySettings): Promise<void> {
    // Invalidate all relevant caches to ensure immediate enforcement
    await this.invalidateUserPrivacyCaches(userId);
    
    // If invisible mode is enabled, make user unsearchable
    if (newPrivacySettings.invisible_mode) {
      await this.enforceInvisibleMode(userId);
    } else {
      await this.removeInvisibleMode(userId);
    }
    
    // If Zero-Algorithm Mode is enabled, stop behavioral tracking
    if (newPrivacySettings.zero_algorithm_mode) {
      await this.enforceZeroAlgorithmMode(userId);
    } else {
      await this.removeZeroAlgorithmMode(userId);
    }
    
    // Handle location privacy changes
    if (!newPrivacySettings.share_location) {
      await this.enforceLocationPrivacy(userId);
    }
    
    // Handle local discovery visibility
    if (!newPrivacySettings.show_in_local_discovery) {
      await this.enforceLocalDiscoveryPrivacy(userId);
    }
    
    // Handle screenshot protection
    if (!newPrivacySettings.allow_screenshots) {
      await this.enforceScreenshotProtection(userId);
    }
    
    // Handle data collection changes
    if (!newPrivacySettings.allow_behavioral_tracking) {
      await this.enforceBehavioralTrackingRestriction(userId);
    }
    
    if (!newPrivacySettings.allow_ai_analysis) {
      await this.enforceAIAnalysisRestriction(userId);
    }
    
    // Handle AI learning permissions (FR-RP3)
    await this.enforceAILearningPermissions(userId, newPrivacySettings.ai_learning_permissions);
    
    // Handle no auto-posting permission (FR-AC6)
    await this.enforceNoAutoPostingRestriction(userId, newPrivacySettings.allow_auto_posting);
    
    // Handle temporary identities (FR-RP4)
    await this.enforceTemporaryIdentities(userId, newPrivacySettings.temporary_identities_enabled, newPrivacySettings.temporary_identity_duration);
    
    // Handle KYC vault (FR-SEC3)
    await this.enforceKYCVault(userId, newPrivacySettings.kyc_vault_enabled);
    
    // Handle anti-screenshot mode (FR-S3)
    if (newPrivacySettings.anti_screenshot_mode) {
      await this.enforceAntiScreenshotMode(userId);
    }
  }

  /**
   * Enforce AI learning permissions (FR-RP3)
   */
  private async enforceAILearningPermissions(userId: string, permissions: { content: boolean; behavior: boolean; preferences: boolean; interactions: boolean; }): Promise<void> {
    try {
      await this.redisClient.set(`ai_learning_permissions:${userId}`, JSON.stringify(permissions), 365 * 24 * 60 * 60); // 1 year
    } catch (error) {
      console.warn(`Failed to enforce AI learning permissions for user ${userId}:`, error);
    }
  }

  /**
   * Enforce no auto-posting restriction (FR-AC6)
   */
  private async enforceNoAutoPostingRestriction(userId: string, allowAutoPosting: boolean): Promise<void> {
    try {
      await this.redisClient.set(`no_auto_posting_restriction:${userId}`, allowAutoPosting ? 'false' : 'true', 365 * 24 * 60 * 60); // 1 year
    } catch (error) {
      console.warn(`Failed to enforce no auto-posting restriction for user ${userId}:`, error);
    }
  }

  /**
   * Enforce temporary identities (FR-RP4)
   */
  private async enforceTemporaryIdentities(userId: string, enabled: boolean, duration: number): Promise<void> {
    try {
      if (enabled) {
        await this.redisClient.set(`temporary_identities:${userId}`, 'true', duration * 60 * 60); // duration in hours
        await this.redisClient.set(`temporary_identity_duration:${userId}`, duration.toString(), duration * 60 * 60); // Store duration
      } else {
        await this.redisClient.del(`temporary_identities:${userId}`);
        await this.redisClient.del(`temporary_identity_duration:${userId}`);
      }
    } catch (error) {
      console.warn(`Failed to enforce temporary identities for user ${userId}:`, error);
    }
  }

  /**
   * Enforce KYC vault (FR-SEC3)
   */
  private async enforceKYCVault(userId: string, enabled: boolean): Promise<void> {
    try {
      if (enabled) {
        await this.redisClient.set(`kyc_vault_enabled:${userId}`, 'true', 365 * 24 * 60 * 60); // 1 year
      } else {
        await this.redisClient.del(`kyc_vault_enabled:${userId}`);
      }
    } catch (error) {
      console.warn(`Failed to enforce KYC vault for user ${userId}:`, error);
    }
  }

  /**
   * Enforce anti-screenshot mode (FR-S3)
   */
  private async enforceAntiScreenshotMode(userId: string): Promise<void> {
    try {
      await this.redisClient.set(`anti_screenshot_mode:${userId}`, 'true', 24 * 60 * 60); // 24 hours
    } catch (error) {
      console.warn(`Failed to enforce anti-screenshot mode for user ${userId}:`, error);
    }
  }

  /**
   * Invalidate all privacy-related caches for a user to ensure immediate enforcement
   */
  private async invalidateUserPrivacyCaches(userId: string): Promise<void> {
    const cacheKeys = [
      `user_settings:${userId}`,
      `privacy_settings:${userId}`,
      `user_profile:${userId}`,
      `search_index:${userId}`,
      `discovery:${userId}`,
      `feature_flags:${userId}`,
    ];
    
    for (const key of cacheKeys) {
      try {
        await this.redisClient.del(key);
      } catch (error) {
        console.warn(`Failed to invalidate cache key ${key}:`, error);
      }
    }
  }

  /**
   * Enforce Invisible Profile Mode - user becomes unsearchable and discoverable only via invite code
   * Implements FR-P1: Invisible Profile Mode
   */
  private async enforceInvisibleMode(userId: string): Promise<void> {
    // Mark user as invisible in Redis
    try {
      await this.redisClient.set(`user_invisible:${userId}`, 'true', 365 * 24 * 60 * 60); // 1 year
      await this.redisClient.del(`search_profile:${userId}`);
    } catch (error) {
      console.warn(`Failed to enforce invisible mode for user ${userId}:`, error);
    }
  }

  /**
   * Remove Invisible Profile Mode enforcement
   */
  private async removeInvisibleMode(userId: string): Promise<void> {
    try {
      // Remove invisible flag
      await this.redisClient.del(`user_invisible:${userId}`);
    } catch (error) {
      console.warn(`Failed to remove invisible mode for user ${userId}:`, error);
    }
  }

  /**
   * Enforce Zero-Algorithm Mode - stop behavioral tracking for ranking
   * Implements FR-RP2: Zero-Algorithm Feed Mode
   */
  private async enforceZeroAlgorithmMode(userId: string): Promise<void> {
    try {
      // Mark user as zero-algorithm mode in Redis
      await this.redisClient.set(`user_zero_algorithm:${userId}`, 'true', 365 * 24 * 60 * 60); // 1 year
      
      // Clear any behavioral tracking data for this user
      await this.clearBehavioralData(userId);
    } catch (error) {
      console.warn(`Failed to enforce zero-algorithm mode for user ${userId}:`, error);
    }
  }

  /**
   * Remove Zero-Algorithm Mode enforcement
   */
  private async removeZeroAlgorithmMode(userId: string): Promise<void> {
    try {
      // Remove zero-algorithm flag
      await this.redisClient.del(`user_zero_algorithm:${userId}`);
    } catch (error) {
      console.warn(`Failed to remove zero-algorithm mode for user ${userId}:`, error);
    }
  }

  /**
   * Clear behavioral tracking data for a user
   */
  private async clearBehavioralData(userId: string): Promise<void> {
    const behavioralKeys = [
      `user_behavior:${userId}`,
      `user_engagement:${userId}`,
      `user_interactions:${userId}`,
      `user_preferences:${userId}`,
      `user_content_preferences:${userId}`,
    ];
    
    for (const key of behavioralKeys) {
      try {
        await this.redisClient.del(key);
      } catch (error) {
        console.warn(`Failed to clear behavioral data for key ${key}:`, error);
      }
    }
  }

  /**
   * Enforce location privacy settings
   */
  private async enforceLocationPrivacy(userId: string): Promise<void> {
    try {
      // Remove user location data
      await this.redisClient.del(`user_location:${userId}`);
    } catch (error) {
      console.warn(`Failed to enforce location privacy for user ${userId}:`, error);
    }
  }

  /**
   * Enforce local discovery privacy settings
   */
  private async enforceLocalDiscoveryPrivacy(userId: string): Promise<void> {
    try {
      // Mark user as not discoverable locally
      await this.redisClient.set(`user_local_discovery:${userId}`, 'false', 24 * 60 * 60); // 24 hours
    } catch (error) {
      console.warn(`Failed to enforce local discovery privacy for user ${userId}:`, error);
    }
  }

  /**
   * Enforce screenshot protection
   */
  private async enforceScreenshotProtection(userId: string): Promise<void> {
    try {
      // Set flag for screenshot protection
      await this.redisClient.set(`screenshot_protection:${userId}`, 'true', 24 * 60 * 60); // 24 hours
    } catch (error) {
      console.warn(`Failed to enforce screenshot protection for user ${userId}:`, error);
    }
  }

  /**
   * Enforce behavioral tracking restrictions
   */
  private async enforceBehavioralTrackingRestriction(userId: string): Promise<void> {
    try {
      // Mark user as restricted from behavioral tracking
      await this.redisClient.set(`behavioral_tracking_restricted:${userId}`, 'true', 365 * 24 * 60 * 60); // 1 year
      // Clear existing behavioral data
      await this.clearBehavioralData(userId);
    } catch (error) {
      console.warn(`Failed to enforce behavioral tracking restriction for user ${userId}:`, error);
    }
  }

  /**
   * Enforce AI analysis restrictions
   */
  private async enforceAIAnalysisRestriction(userId: string): Promise<void> {
    try {
      // Mark user as restricted from AI analysis
      await this.redisClient.set(`ai_analysis_restricted:${userId}`, 'true', 365 * 24 * 60 * 60); // 1 year
    } catch (error) {
      console.warn(`Failed to enforce AI analysis restriction for user ${userId}:`, error);
    }
  }

  /**
   * Check if a user is in invisible mode
   */
  async isInvisibleMode(userId: string): Promise<boolean> {
    try {
      const value = await this.redisClient.get(`user_invisible:${userId}`);
      return value === 'true';
    } catch (error) {
      console.warn(`Failed to check invisible mode for user ${userId}:`, error);
      return false;
    }
  }

  /**
   * Check if a user has Zero-Algorithm Mode enabled
   */
  async hasZeroAlgorithmMode(userId: string): Promise<boolean> {
    try {
      const value = await this.redisClient.get(`user_zero_algorithm:${userId}`);
      return value === 'true';
    } catch (error) {
      console.warn(`Failed to check zero-algorithm mode for user ${userId}:`, error);
      return false;
    }
  }

  /**
   * Check if a user has behavioral tracking disabled
   */
  async hasBehavioralTrackingDisabled(userId: string): Promise<boolean> {
    try {
      const value = await this.redisClient.get(`behavioral_tracking_restricted:${userId}`);
      return value === 'true';
    } catch (error) {
      console.warn(`Failed to check behavioral tracking restriction for user ${userId}:`, error);
      return false;
    }
  }

  /**
   * Check if a user has AI analysis disabled
   */
  async hasAIAnalysisDisabled(userId: string): Promise<boolean> {
    try {
      const value = await this.redisClient.get(`ai_analysis_restricted:${userId}`);
      return value === 'true';
    } catch (error) {
      console.warn(`Failed to check AI analysis restriction for user ${userId}:`, error);
      return false;
    }
  }

}