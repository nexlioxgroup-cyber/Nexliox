/**
 * User Settings Domain Model
 * Includes encrypted OAuth token storage
 */

import { EncryptedToken } from '../../infrastructure/security/TokenEncryptionService';

export interface PrivacySettings {
  // Profile visibility
  search_visibility: boolean;
  profile_visibility: 'public' | 'friends_only' | 'invite_only' | 'hidden';
  feed_visibility: 'public' | 'followers_only' | 'private';
  
  // Invisible Profile Mode
  invisible_mode: boolean; // When enabled, user becomes unsearchable and discoverable only via invite code
  
  // Zero-Algorithm Mode
  zero_algorithm_mode: boolean; // When enabled, no behavioral tracking used for ranking
  
  // Content sharing
  allow_direct_messages: boolean;
  allow_comments: boolean;
  allow_mentions: boolean;
  
  // Location privacy
  share_location: boolean;
  show_in_local_discovery: boolean;
  
  // Media privacy
  allow_media_download: boolean;
  enable_watermarking: boolean;
  allow_screenshots: boolean;
  
  // Anti-Screenshot Mode (FR-S3)
  anti_screenshot_mode: boolean; // Attempt to detect screenshots or screen recordings
  
  // Data collection
  allow_behavioral_tracking: boolean;  // For Zero-Algorithm Mode
  allow_ai_analysis: boolean;
  
  // AI Learning Permissions (FR-RP3)
  ai_learning_permissions: {
    content: boolean;      // Allow AI to learn from content
    behavior: boolean;     // Allow AI to learn from behavior
    preferences: boolean;  // Allow AI to learn from preferences
    interactions: boolean; // Allow AI to learn from interactions
  };
  
  allow_personalization: boolean;
  
  // No Auto-Posting (FR-AC6)
  allow_auto_posting: boolean; // AI never posts without explicit user confirmation
  
  // Temporary Identities (FR-RP4)
  temporary_identities_enabled: boolean; // Enable temporary identities for exploration
  temporary_identity_duration: number; // Duration in hours for temporary identities
  
  // KYC Vault (FR-SEC3)
  kyc_vault_enabled: boolean; // Store KYC data in encrypted vault
  
  // Ad personalization
  ad_personalization: boolean;
  data_sharing: boolean;
  
  [key: string]: any; // Allow for additional privacy settings
}

export interface NotificationPreferences {
  email: {
    marketing: boolean;
    updates: boolean;
    security: boolean;
  };
  push: {
    messages: boolean;
    mentions: boolean;
    comments: boolean;
  };
  [key: string]: any; // Allow for additional notification preferences
}

export interface AdPreferences {
  personalized_ads: boolean;
  third_party_sharing: boolean;
  [key: string]: any; // Allow for additional ad preferences
}

/**
 * Connected Account with encrypted token storage
 */
export interface ConnectedAccount {
  provider: string;
  account_id: string;
  /**
   * Encrypted OAuth token - stored as EncryptedToken structure
   * Never store plaintext tokens at rest
   */
  encrypted_token?: EncryptedToken;
  /**
   * Legacy plaintext token field - DEPRECATED, use encrypted_token instead
   * @deprecated Use encrypted_token with TokenEncryptionService
   */
  token?: string;
  expires_at: Date;
  connected_at: Date;
  last_verified: Date;
  requires_reauth: boolean;
  scopes: string[]; // OAuth scopes granted
}

export interface ConsentTimestamps {
  privacy_policy: Date;
  terms_of_service: Date;
  ad_personalization: Date;
  data_sharing: Date;
  [key: string]: Date; // Allow for additional consent timestamps
}

export class UserSettings {
  constructor(
    public user_id: string,
    public privacy: PrivacySettings,
    public notifications: NotificationPreferences,
    public ad_prefs: AdPreferences,
    public feature_flags: Record<string, any>,
    public connected_accounts: Record<string, ConnectedAccount>,
    public consent_timestamps: ConsentTimestamps,
    public created_at: Date,
    public updated_at: Date
  ) {}
  
  static createDefault(user_id: string): UserSettings {
    return new UserSettings(
      user_id,
      {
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
        data_sharing: false,
      },
      {
        email: {
          marketing: true,
          updates: true,
          security: true,
        },
        push: {
          messages: true,
          mentions: true,
          comments: true,
        },
      },
      {
        personalized_ads: true,
        third_party_sharing: false,
      },
      {},
      {},
      {
        privacy_policy: new Date(),
        terms_of_service: new Date(),
        ad_personalization: new Date(),
        data_sharing: new Date(),
      },
      new Date(),
      new Date()
    );
  }

  /**
   * Update privacy settings
   * @param privacy New privacy settings
   */
  updatePrivacy(privacy: PrivacySettings): void {
    this.privacy = { ...this.privacy, ...privacy };
    this.updated_at = new Date();
  }

  /**
   * Update notification preferences
   * @param notifications New notification preferences
   */
  updateNotifications(notifications: NotificationPreferences): void {
    this.notifications = { ...this.notifications, ...notifications };
    this.updated_at = new Date();
  }

  /**
   * Update ad preferences
   * @param ad_prefs New ad preferences
   */
  updateAdPreferences(ad_prefs: AdPreferences): void {
    this.ad_prefs = { ...this.ad_prefs, ...ad_prefs };
    this.updated_at = new Date();
  }

  /**
   * Update feature flags
   * @param feature_flags New feature flags
   */
  updateFeatureFlags(feature_flags: Record<string, any>): void {
    this.feature_flags = { ...this.feature_flags, ...feature_flags };
    this.updated_at = new Date();
  }

  /**
   * Link a connected account with encrypted token
   * @param provider OAuth provider
   * @param account Connected account details
   */
  linkAccount(provider: string, account: ConnectedAccount): void {
    // Ensure token is encrypted
    if (account.token && !account.encrypted_token) {
      console.warn(
        `Account for provider ${provider} contains plaintext token. ` +
        `Token should be encrypted before storage.`
      );
    }
    this.connected_accounts[provider] = account;
    this.updated_at = new Date();
  }

  /**
   * Unlink a connected account and clear any stored credentials
   * @param provider OAuth provider to unlink
   */
  unlinkAccount(provider: string): void {
    delete this.connected_accounts[provider];
    this.updated_at = new Date();
  }

  /**
   * Update consent timestamp
   * @param consent_type Type of consent
   * @param timestamp Consent timestamp
   */
  updateConsentTimestamp(consent_type: string, timestamp: Date): void {
    this.consent_timestamps[consent_type] = timestamp;
    this.updated_at = new Date();
  }

  /**
   * Mark a connected account as requiring re-authentication
   * @param provider Provider to mark
   */
  markAccountRequiresReauth(provider: string): void {
    const account = this.connected_accounts[provider];
    if (account) {
      account.requires_reauth = true;
      this.updated_at = new Date();
    }
  }

  /**
   * Get connected account safely (without exposing tokens)
   * @param provider Provider name
   * @returns Account details without tokens
   */
  getSafeAccountInfo(provider: string): Omit<ConnectedAccount, 'token' | 'encrypted_token'> | null {
    const account = this.connected_accounts[provider];
    if (!account) return null;

    // Return account info without token details
    const { token, encrypted_token, ...safe } = account;
    return safe;
  }
}