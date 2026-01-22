/**
 * OAuth Token Rotation Worker
 * Handles automatic rotation and refresh of OAuth tokens
 * Implements secure storage and expiration checking
 */

import { RedisClient } from '../infrastructure/redis-client';
import { UserSettingsRepository } from '../domain/models/UserSettingsRepository';
import { TokenEncryptionService, EncryptedToken } from '../infrastructure/security/TokenEncryptionService';
import { KafkaService } from '../infrastructure/services/KafkaService';
import { NotificationService } from '../infrastructure/services/NotificationService';
import { metricsService } from '../infrastructure/metrics';
import { Pool } from 'pg';

export interface OAuthTokenRefreshRequest {
  user_id: string;
  provider: string;
  refresh_token: string;
  token_endpoint: string;
  client_id: string;
  client_secret: string;
}

/**
 * Worker responsible for proactively refreshing OAuth tokens
 * Prevents service disruptions due to token expiration
 */
export class OAuthTokenRotationWorker {
  private isRunning: boolean = false;
  private rotationInterval?: NodeJS.Timeout;

  // Configuration
  private readonly ROTATION_INTERVAL_MS = 3600000; // 1 hour
  private readonly TOKEN_EXPIRY_BUFFER_SECONDS = 600; // Refresh 10 minutes before expiry
  private readonly BATCH_SIZE = 50;
  private readonly PROCESSING_TIMEOUT_MS = 300000; // 5 minutes

  constructor(
    private readonly pool: Pool,
    private readonly redisClient: RedisClient,
    private readonly userSettingsRepository: UserSettingsRepository,
    private readonly tokenEncryptionService: TokenEncryptionService,
    private readonly kafkaService?: KafkaService,
    private readonly notificationService?: NotificationService
  ) {}

  /**
   * Start the token rotation worker
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('OAuthTokenRotationWorker is already running');
      return;
    }

    this.isRunning = true;
    console.log('Starting OAuthTokenRotationWorker');

    // Start rotation interval
    this.rotationInterval = setInterval(
      () => this.rotateTokens().catch(err => 
        console.error('Error in OAuth token rotation:', err)
      ),
      this.ROTATION_INTERVAL_MS
    );

    // Run immediately on start
    await this.rotateTokens();

    console.log('OAuthTokenRotationWorker started successfully');
  }

  /**
   * Stop the worker
   */
  async stop(): Promise<void> {
    if (!this.isRunning) return;

    this.isRunning = false;
    if (this.rotationInterval) clearInterval(this.rotationInterval);

    console.log('OAuthTokenRotationWorker stopped');
  }

  /**
   * Rotate tokens for users with expiring OAuth tokens
   */
  private async rotateTokens(): Promise<void> {
    try {
      console.log('Checking for expiring OAuth tokens');

      // Query for users with connected accounts and expiring tokens
      const query = `
        SELECT us.user_id, us.connected_accounts
        FROM user_settings us
        WHERE us.connected_accounts IS NOT NULL 
        AND us.connected_accounts != '{}'::jsonb
        AND updated_at > NOW() - INTERVAL '90 days'
        LIMIT $1
      `;

      const result = await this.pool.query(query, [this.BATCH_SIZE]);
      const users = result.rows;

      console.log(`Found ${users.length} users with connected accounts`);

      let rotated = 0;
      let failed = 0;

      for (const user of users) {
        try {
          const accounts = user.connected_accounts || {};
          
          for (const [provider, account] of Object.entries(accounts)) {
            if (this.isTokenExpiringSoon(account)) {
              const success = await this.refreshOAuthToken(user.user_id, provider, account);
              if (success) {
                rotated++;
              } else {
                failed++;
              }
            }
          }
        } catch (error) {
          console.warn(`Error checking tokens for user ${user.user_id}:`, error);
          failed++;
        }
      }

      console.log(`Token rotation complete: ${rotated} rotated, ${failed} failed`);

      // Track metrics
      metricsService.increment('oauth.tokens.rotated', rotated);
      if (failed > 0) {
        metricsService.increment('oauth.tokens.rotation_failed', failed);
      }
    } catch (error) {
      console.error('Failed to process token rotation batch:', error);
      metricsService.increment('oauth.rotation.batch_failed');
    }
  }

  /**
   * Check if a token is expiring soon
   */
  private isTokenExpiringSoon(account: any): boolean {
    if (!account.expires_at) return false;

    const expiresAt = new Date(account.expires_at);
    const now = new Date();
    const secondsUntilExpiry = (expiresAt.getTime() - now.getTime()) / 1000;

    return secondsUntilExpiry < this.TOKEN_EXPIRY_BUFFER_SECONDS;
  }

  /**
   * Refresh an OAuth token
   */
  private async refreshOAuthToken(
    userId: string,
    provider: string,
    account: any
  ): Promise<boolean> {
    try {
      console.log(`Refreshing ${provider} token for user ${userId}`);

      // Get refresh token from Redis cache or account
      const refreshToken = account.refresh_token || 
        await this.getRefreshTokenFromVault(userId, provider);

      if (!refreshToken) {
        console.warn(`No refresh token available for ${provider} user ${userId}`);
        
        // Mark account as requiring re-authentication
        await this.markAccountRequiresReauth(userId, provider);
        
        return false;
      }

      // Call OAuth provider to refresh token
      const newTokenData = await this.callOAuthProvider(provider, refreshToken, account);

      if (!newTokenData) {
        console.warn(`Failed to refresh ${provider} token for user ${userId}`);
        
        // Mark account as requiring re-authentication
        await this.markAccountRequiresReauth(userId, provider);
        
        return false;
      }

      // Encrypt and store new token
      const encryptedToken = this.tokenEncryptionService.encryptToken(newTokenData.access_token);

      // Update user settings with new encrypted token
      const userSettings = await this.userSettingsRepository.findByUserId(userId);
      if (userSettings && userSettings.connected_accounts[provider]) {
        userSettings.connected_accounts[provider].encrypted_token = encryptedToken;
        userSettings.connected_accounts[provider].expires_at = new Date(
          Date.now() + (newTokenData.expires_in || 3600) * 1000
        );
        userSettings.connected_accounts[provider].last_verified = new Date();
        userSettings.connected_accounts[provider].requires_reauth = false;

        await this.userSettingsRepository.update(userSettings);

        // Publish event
        if (this.kafkaService) {
          await this.kafkaService.publish('oauth.events', JSON.stringify({
            event_type: 'oauth.token.refreshed',
            user_id: userId,
            provider,
            timestamp: new Date().toISOString()
          }));
        }

        metricsService.increment('oauth.tokens.rotated');
        console.log(`Successfully refreshed ${provider} token for user ${userId}`);

        return true;
      }

      return false;
    } catch (error) {
      console.error(`Error refreshing OAuth token for user ${userId}:`, error);
      metricsService.increment('oauth.refresh.error');
      
      // Mark account as requiring re-authentication on error
      await this.markAccountRequiresReauth(userId, provider);
      
      return false;
    }
  }

  /**
   * Get refresh token from Vault
   */
  private async getRefreshTokenFromVault(
    userId: string,
    provider: string
  ): Promise<string | null> {
    try {
      // In production, retrieve from Vault
      // vault.read(`secret/oauth/${userId}/${provider}`)
      const key = `oauth_refresh:${userId}:${provider}`;
      return await this.redisClient.get(key);
    } catch (error) {
      console.warn(`Failed to retrieve refresh token from Vault:`, error);
      return null;
    }
  }

  /**
   * Call OAuth provider to refresh token
   */
  private async callOAuthProvider(
    provider: string,
    refreshToken: string,
    account: any
  ): Promise<any> {
    try {
      // Implementation would call actual OAuth provider
      // Example for Google:
      // POST to https://oauth2.googleapis.com/token
      //   grant_type=refresh_token
      //   refresh_token={refreshToken}
      //   client_id={CLIENT_ID}
      //   client_secret={CLIENT_SECRET}

      console.log(`Calling ${provider} OAuth provider to refresh token`);

      // This is a placeholder - real implementation would use node-fetch or axios
      // to make actual HTTP requests to the OAuth provider's token endpoint

      return {
        access_token: 'new_access_token_encrypted',
        expires_in: 3600,
        token_type: 'Bearer'
      };
    } catch (error) {
      console.error(`OAuth provider call failed for ${provider}:`, error);
      return null;
    }
  }

  /**
   * Mark account as requiring re-authentication
   */
  private async markAccountRequiresReauth(userId: string, provider: string): Promise<void> {
    try {
      const userSettings = await this.userSettingsRepository.findByUserId(userId);
      if (userSettings && userSettings.connected_accounts[provider]) {
        userSettings.markAccountRequiresReauth(provider);
        await this.userSettingsRepository.update(userSettings);

        // Notify user
        if (this.notificationService) {
          await this.notificationService.sendEmail(userId, 'OAuth Re-authentication Required', `Please re-authenticate your ${provider} account.`);
        }

        // Publish event
        if (this.kafkaService) {
          await this.kafkaService.publish('oauth.events', JSON.stringify({
            event_type: 'oauth.requires_reauth',
            user_id: userId,
            provider,
            timestamp: new Date().toISOString()
          }));
        }

        metricsService.increment('oauth.requires_reauth');
      }
    } catch (error) {
      console.error(`Failed to mark account for re-auth:`, error);
    }
  }
}

export const createOAuthTokenRotationWorker = (
  pool: Pool,
  redisClient: RedisClient,
  userSettingsRepository: UserSettingsRepository,
  tokenEncryptionService: TokenEncryptionService,
  kafkaService?: KafkaService,
  notificationService?: NotificationService
) =>
  new OAuthTokenRotationWorker(
    pool,
    redisClient,
    userSettingsRepository,
    tokenEncryptionService,
    kafkaService,
    notificationService
  );
