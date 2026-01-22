/**
 * Privacy Dashboard Service
 * Implements FR-P2 and FR-RP5: Privacy Dashboard functionality
 */

import { UserSettings } from '../../domain/models/UserSettings';
import { UserSettingsRepository } from '../../domain/models/UserSettingsRepository';
import { ConsentAuditRepository } from '../../domain/models/ConsentAuditRepository';
import { ConsentAudit } from '../../domain/models/ConsentAudit';
import { RedisClient } from '../../infrastructure/redis-client';

export interface PrivacyDashboardData {
  userId: string;
  privacySettings: any;
  permissions: PrivacyPermission[];
  consentHistory: ConsentAudit[];
  ingestionModules: IngestionModule[];
  lastUpdated: Date;
  complianceStatus: string;
}

export interface PrivacyPermission {
  name: string;
  description: string;
  status: 'granted' | 'revoked' | 'pending';
  timestamp: Date;
  module: string;
}

export interface IngestionModule {
  name: string;
  description: string;
  active: boolean;
  dataTypes: string[];
  lastAccess: Date;
}

export class PrivacyDashboardService {
  constructor(
    private readonly userSettingsRepository: UserSettingsRepository,
    private readonly consentAuditRepository: ConsentAuditRepository,
    private readonly redisClient: RedisClient
  ) {}

  /**
   * Get privacy dashboard data for a user
   * Implements FR-P2: Privacy Dashboard and FR-RP5: Privacy Dashboard
   */
  async getPrivacyDashboardData(userId: string): Promise<PrivacyDashboardData> {
    // Get user settings
    const settings = await this.userSettingsRepository.findByUserId(userId);
    
    if (!settings) {
      throw new Error(`User settings not found for user ${userId}`);
    }

    // Get consent history
    const consentHistory = await this.consentAuditRepository.findByUserId(userId, 50, 0);

    // Get permissions based on privacy settings
    const permissions = this.extractPermissionsFromSettings(settings);

    // Get ingestion modules
    const ingestionModules = await this.getIngestionModules(userId);

    // Get compliance status
    const complianceStatus = await this.getComplianceStatus(userId);

    return {
      userId,
      privacySettings: settings.privacy,
      permissions,
      consentHistory,
      ingestionModules,
      lastUpdated: settings.updated_at,
      complianceStatus
    };
  }

  /**
   * Extract permissions from user settings
   */
  private extractPermissionsFromSettings(settings: UserSettings): PrivacyPermission[] {
    const permissions: PrivacyPermission[] = [];

    // Profile visibility permissions
    permissions.push({
      name: 'profile_visibility',
      description: 'Control who can see your profile',
      status: settings.privacy.profile_visibility === 'hidden' ? 'revoked' : 'granted',
      timestamp: settings.updated_at,
      module: 'profile'
    });

    // Search visibility permission
    permissions.push({
      name: 'search_visibility',
      description: 'Allow others to find you in search',
      status: settings.privacy.search_visibility ? 'granted' : 'revoked',
      timestamp: settings.updated_at,
      module: 'search'
    });

    // Invisible mode permission
    permissions.push({
      name: 'invisible_mode',
      description: 'Make profile unsearchable, discoverable only via invite',
      status: settings.privacy.invisible_mode ? 'granted' : 'revoked',
      timestamp: settings.updated_at,
      module: 'privacy'
    });

    // AI analysis permission
    permissions.push({
      name: 'ai_analysis',
      description: 'Allow AI to analyze your data',
      status: settings.privacy.allow_ai_analysis ? 'granted' : 'revoked',
      timestamp: settings.updated_at,
      module: 'ai'
    });

    // Behavioral tracking permission
    permissions.push({
      name: 'behavioral_tracking',
      description: 'Allow behavioral tracking for personalization',
      status: settings.privacy.allow_behavioral_tracking ? 'granted' : 'revoked',
      timestamp: settings.updated_at,
      module: 'analytics'
    });

    // AI learning permissions (FR-RP3)
    permissions.push({
      name: 'ai_learning_content',
      description: 'Allow AI to learn from your content',
      status: settings.privacy.ai_learning_permissions.content ? 'granted' : 'revoked',
      timestamp: settings.updated_at,
      module: 'ai_learning'
    });

    permissions.push({
      name: 'ai_learning_behavior',
      description: 'Allow AI to learn from your behavior',
      status: settings.privacy.ai_learning_permissions.behavior ? 'granted' : 'revoked',
      timestamp: settings.updated_at,
      module: 'ai_learning'
    });

    permissions.push({
      name: 'ai_learning_preferences',
      description: 'Allow AI to learn from your preferences',
      status: settings.privacy.ai_learning_permissions.preferences ? 'granted' : 'revoked',
      timestamp: settings.updated_at,
      module: 'ai_learning'
    });

    permissions.push({
      name: 'ai_learning_interactions',
      description: 'Allow AI to learn from your interactions',
      status: settings.privacy.ai_learning_permissions.interactions ? 'granted' : 'revoked',
      timestamp: settings.updated_at,
      module: 'ai_learning'
    });

    // No auto-posting permission (FR-AC6)
    permissions.push({
      name: 'auto_posting',
      description: 'Allow AI to post on your behalf',
      status: settings.privacy.allow_auto_posting ? 'granted' : 'revoked',
      timestamp: settings.updated_at,
      module: 'ai'
    });

    // Temporary identities permission (FR-RP4)
    permissions.push({
      name: 'temporary_identities',
      description: 'Enable temporary identities for exploration',
      status: settings.privacy.temporary_identities_enabled ? 'granted' : 'revoked',
      timestamp: settings.updated_at,
      module: 'identity'
    });

    // KYC vault permission (FR-SEC3)
    permissions.push({
      name: 'kyc_vault',
      description: 'Store KYC data in encrypted vault',
      status: settings.privacy.kyc_vault_enabled ? 'granted' : 'revoked',
      timestamp: settings.updated_at,
      module: 'compliance'
    });

    // Anti-screenshot mode (FR-S3)
    permissions.push({
      name: 'anti_screenshot_mode',
      description: 'Attempt to detect screenshots or screen recordings',
      status: settings.privacy.anti_screenshot_mode ? 'granted' : 'revoked',
      timestamp: settings.updated_at,
      module: 'security'
    });

    return permissions;
  }

  /**
   * Get ingestion modules for the user
   */
  private async getIngestionModules(userId: string): Promise<IngestionModule[]> {
    // This would typically come from configuration or service discovery
    // For now, return a static list of known modules
    return [
      {
        name: 'content_analyzer',
        description: 'Analyzes your content for personalization',
        active: await this.isModuleActive(userId, 'content_analyzer'),
        dataTypes: ['text', 'images', 'videos'],
        lastAccess: await this.getLastAccessTime(userId, 'content_analyzer')
      },
      {
        name: 'behavior_tracker',
        description: 'Tracks your behavior for recommendations',
        active: await this.isModuleActive(userId, 'behavior_tracker'),
        dataTypes: ['clicks', 'views', 'time_spent'],
        lastAccess: await this.getLastAccessTime(userId, 'behavior_tracker')
      },
      {
        name: 'ai_analyzer',
        description: 'AI analysis of your data',
        active: await this.isModuleActive(userId, 'ai_analyzer'),
        dataTypes: ['preferences', 'interactions', 'content'],
        lastAccess: await this.getLastAccessTime(userId, 'ai_analyzer')
      },
      {
        name: 'personalization_engine',
        description: 'Uses your data for personalization',
        active: await this.isModuleActive(userId, 'personalization_engine'),
        dataTypes: ['preferences', 'behavior', 'content'],
        lastAccess: await this.getLastAccessTime(userId, 'personalization_engine')
      },
      {
        name: 'ad_targeter',
        description: 'Uses your data for ad targeting',
        active: await this.isModuleActive(userId, 'ad_targeter'),
        dataTypes: ['behavior', 'preferences', 'demographics'],
        lastAccess: await this.getLastAccessTime(userId, 'ad_targeter')
      }
    ];
  }

  /**
   * Check if a module is active for the user
   */
  private async isModuleActive(userId: string, moduleName: string): Promise<boolean> {
    // Check if the user has granted permissions for this module
    const settings = await this.userSettingsRepository.findByUserId(userId);
    if (!settings) return false;

    switch (moduleName) {
      case 'content_analyzer':
        return settings.privacy.allow_ai_analysis;
      case 'behavior_tracker':
        return settings.privacy.allow_behavioral_tracking;
      case 'ai_analyzer':
        return settings.privacy.allow_ai_analysis;
      case 'personalization_engine':
        return settings.privacy.allow_personalization;
      case 'ad_targeter':
        return settings.privacy.ad_personalization;
      default:
        return false;
    }
  }

  /**
   * Get last access time for a module
   */
  private async getLastAccessTime(userId: string, moduleName: string): Promise<Date> {
    try {
      const lastAccess = await this.redisClient.get(`module_last_access:${moduleName}:${userId}`);
      return lastAccess ? new Date(lastAccess) : new Date(0);
    } catch (error) {
      console.warn(`Failed to get last access time for module ${moduleName} and user ${userId}:`, error);
      return new Date(0);
    }
  }

  /**
   * Get compliance status for the user
   */
  private async getComplianceStatus(userId: string): Promise<string> {
    // This would typically check various compliance requirements
    // For now, return a basic status based on settings
    const settings = await this.userSettingsRepository.findByUserId(userId);
    if (!settings) return 'non-compliant';

    // Check if all required consents are given
    const requiredConsents = [
      settings.consent_timestamps.privacy_policy,
      settings.consent_timestamps.terms_of_service
    ];

    const allConsentsGiven = requiredConsents.every(consent => consent instanceof Date && consent.getTime() > 0);

    return allConsentsGiven ? 'compliant' : 'non-compliant';
  }
}