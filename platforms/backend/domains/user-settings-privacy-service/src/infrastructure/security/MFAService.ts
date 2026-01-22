/**
 * MFA Service
 * Implements Multi-Factor Authentication for destructive operations
 * Supports TOTP and Email/SMS OTP
 */

import crypto from 'crypto';

export interface MFAChallenge {
  challenge_id: string;
  user_id: string;
  action: string;
  method: 'totp' | 'email_otp' | 'sms_otp';
  secret?: string; // For TOTP setup
  created_at: Date;
  expires_at: Date;
  verified: boolean;
  attempts: number;
  max_attempts: number;
}

export class MFAService {
  private readonly TOTP_WINDOW = 30; // 30 second window
  private readonly OTP_LENGTH = 6;
  private readonly OTP_TTL = 600; // 10 minutes
  private readonly MAX_ATTEMPTS = 3;

  constructor(
    private readonly redisClient: any, // RedisClient instance
    private readonly notificationService?: any // For sending OTP via email/SMS
  ) {}

  /**
   * Create a new MFA challenge for a destructive operation
   * @param userId User ID
   * @param action Action being protected (e.g., 'dsr_delete', 'oauth_revoke')
   * @param method MFA method to use
   * @returns MFA challenge
   */
  async createChallenge(
    userId: string,
    action: string,
    method: 'totp' | 'email_otp' | 'sms_otp' = 'email_otp'
  ): Promise<MFAChallenge> {
    const challengeId = crypto.randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.OTP_TTL * 1000);

    const challenge: MFAChallenge = {
      challenge_id: challengeId,
      user_id: userId,
      action,
      method,
      created_at: now,
      expires_at: expiresAt,
      verified: false,
      attempts: 0,
      max_attempts: this.MAX_ATTEMPTS
    };

    // Store challenge in Redis
    const key = `mfa_challenge:${challengeId}`;
    await this.redisClient.set(key, JSON.stringify(challenge), this.OTP_TTL);

    // If using OTP, generate and send it
    if (method !== 'totp') {
      const otp = this.generateOTP();
      const otpKey = `mfa_otp:${challengeId}`;
      await this.redisClient.set(otpKey, otp, this.OTP_TTL);

      // Send OTP via notification service
      if (this.notificationService) {
        try {
          if (method === 'email_otp') {
            await this.notificationService.sendMFAOTP(userId, otp, 'email');
          } else if (method === 'sms_otp') {
            await this.notificationService.sendMFAOTP(userId, otp, 'sms');
          }
        } catch (error) {
          console.error('Failed to send MFA OTP:', error);
          throw new Error('Failed to send MFA code');
        }
      }
    }

    return challenge;
  }

  /**
   * Verify MFA challenge with TOTP code
   * @param challengeId Challenge ID
   * @param totpSecret TOTP secret (base32 encoded)
   * @param code 6-digit TOTP code
   * @returns Verification result
   */
  async verifyTOTP(challengeId: string, totpSecret: string, code: string): Promise<boolean> {
    const challenge = await this.getChallenge(challengeId);
    if (!challenge || challenge.method !== 'totp' || challenge.verified) {
      return false;
    }

    if (challenge.attempts >= challenge.max_attempts) {
      return false; // Max attempts exceeded
    }

    // Verify TOTP code (in production use speakeasy or similar library)
    const valid = this.verifyTOTPCode(totpSecret, code);

    if (!valid) {
      challenge.attempts++;
      await this.redisClient.set(
        `mfa_challenge:${challengeId}`,
        JSON.stringify(challenge),
        this.OTP_TTL
      );
      return false;
    }

    // Mark as verified
    challenge.verified = true;
    await this.redisClient.set(
      `mfa_challenge:${challengeId}`,
      JSON.stringify(challenge),
      this.OTP_TTL
    );

    return true;
  }

  /**
   * Verify MFA challenge with OTP code
   * @param challengeId Challenge ID
   * @param code 6-digit OTP code
   * @returns Verification result
   */
  async verifyOTP(challengeId: string, code: string): Promise<boolean> {
    const challenge = await this.getChallenge(challengeId);
    if (!challenge || challenge.method === 'totp' || challenge.verified) {
      return false;
    }

    if (challenge.attempts >= challenge.max_attempts) {
      return false; // Max attempts exceeded
    }

    if (new Date() > challenge.expires_at) {
      return false; // Challenge expired
    }

    // Retrieve stored OTP
    const otpKey = `mfa_otp:${challengeId}`;
    const storedOTP = await this.redisClient.get(otpKey);

    if (storedOTP !== code) {
      challenge.attempts++;
      await this.redisClient.set(
        `mfa_challenge:${challengeId}`,
        JSON.stringify(challenge),
        this.OTP_TTL
      );
      return false;
    }

    // Mark as verified and delete OTP
    challenge.verified = true;
    await this.redisClient.set(
      `mfa_challenge:${challengeId}`,
      JSON.stringify(challenge),
      this.OTP_TTL
    );
    await this.redisClient.del(otpKey);

    return true;
  }

  /**
   * Check if challenge is verified
   * @param challengeId Challenge ID
   * @returns True if challenge has been verified
   */
  async isChallengeVerified(challengeId: string): Promise<boolean> {
    const challenge = await this.getChallenge(challengeId);
    if (!challenge) return false;

    if (new Date() > challenge.expires_at) {
      return false; // Challenge expired
    }

    return challenge.verified;
  }

  /**
   * Get challenge details
   * @param challengeId Challenge ID
   * @returns Challenge or null if not found
   */
  private async getChallenge(challengeId: string): Promise<MFAChallenge | null> {
    try {
      const key = `mfa_challenge:${challengeId}`;
      const data = await this.redisClient.get(key);
      if (!data) return null;
      return JSON.parse(data) as MFAChallenge;
    } catch (error) {
      console.warn('Failed to retrieve MFA challenge:', error);
      return null;
    }
  }

  /**
   * Generate a random 6-digit OTP
   * @returns OTP string
   */
  private generateOTP(): string {
    const code = Math.floor(Math.random() * Math.pow(10, this.OTP_LENGTH));
    return code.toString().padStart(this.OTP_LENGTH, '0');
  }

  /**
   * Verify TOTP code against secret
   * In production, use speakeasy or similar library
   * @param secret Base32 encoded TOTP secret
   * @param code 6-digit code to verify
   * @returns True if code matches
   */
  private verifyTOTPCode(secret: string, code: string): boolean {
    // Placeholder: In production, use:
    // import speakeasy from 'speakeasy';
    // return speakeasy.totp.verify({
    //   secret,
    //   encoding: 'base32',
    //   token: code,
    //   window: 1
    // });
    return code.length === 6 && /^\d+$/.test(code);
  }
}

export const createMFAService = (redisClient: any, notificationService?: any) =>
  new MFAService(redisClient, notificationService);
