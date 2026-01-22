import { Logger } from '@nexliox/logger';
import { WebAuthnService, WebAuthnCredential } from './WebAuthnService';
import crypto from 'crypto';

export interface BiometricDevice {
  id: string;
  userId: string;
  deviceName: string;
  deviceType: 'fingerprint' | 'face' | 'iris' | 'voice' | 'unknown';
  platform: 'ios' | 'android' | 'windows' | 'macos' | 'linux';
  credentialId: string;
  publicKey: string;
  enrolledAt: Date;
  lastUsedAt?: Date;
  isActive: boolean;
  trustScore: number;
}

export interface BiometricEnrollmentRequest {
  userId: string;
  deviceName: string;
  deviceType: BiometricDevice['deviceType'];
  platform: BiometricDevice['platform'];
  biometricData?: string; // Encrypted biometric template
}

export interface BiometricAuthRequest {
  userId: string;
  deviceId?: string;
  biometricData: string;
  challenge: string;
}

export interface BiometricAuthResponse {
  success: boolean;
  deviceId?: string;
  trustScore: number;
  requiresAdditionalAuth?: boolean;
  message?: string;
}

export class BiometricService {
  private readonly logger: Logger;
  private readonly webAuthnService: WebAuthnService;
  private readonly encryptionKey: Buffer;

  constructor(config: {
    webAuthnService: WebAuthnService;
    encryptionKey: string;
  }) {
    this.logger = new Logger('BiometricService');
    this.webAuthnService = config.webAuthnService;
    this.encryptionKey = Buffer.from(config.encryptionKey, 'hex');
  }

  /**
   * Enroll a new biometric device
   */
  async enrollBiometricDevice(
    request: BiometricEnrollmentRequest,
    webAuthnCredential: WebAuthnCredential
  ): Promise<BiometricDevice> {
    try {
      const deviceId = this.generateDeviceId();

      const device: BiometricDevice = {
        id: deviceId,
        userId: request.userId,
        deviceName: request.deviceName,
        deviceType: request.deviceType,
        platform: request.platform,
        credentialId: webAuthnCredential.id,
        publicKey: webAuthnCredential.publicKey,
        enrolledAt: new Date(),
        isActive: true,
        trustScore: this.calculateInitialTrustScore(request),
      };

      this.logger.info('Biometric device enrolled', {
        userId: request.userId,
        deviceId,
        deviceType: request.deviceType,
      });

      return device;
    } catch (error) {
      this.logger.error('Failed to enroll biometric device', { error });
      throw new Error('Biometric enrollment failed');
    }
  }

  /**
   * Authenticate using biometric data
   */
  async authenticateBiometric(
    request: BiometricAuthRequest,
    device: BiometricDevice
  ): Promise<BiometricAuthResponse> {
    try {
      // Verify device is active
      if (!device.isActive) {
        return {
          success: false,
          trustScore: 0,
          message: 'Device is not active',
        };
      }

      // Verify biometric data
      const isValid = await this.verifyBiometricData(
        request.biometricData,
        device
      );

      if (!isValid) {
        await this.handleFailedAttempt(device);
        return {
          success: false,
          trustScore: device.trustScore,
          message: 'Biometric verification failed',
        };
      }

      // Update trust score based on successful authentication
      const newTrustScore = this.updateTrustScore(device, true);

      // Determine if additional authentication is needed
      const requiresAdditionalAuth = newTrustScore < 0.7;

      this.logger.info('Biometric authentication successful', {
        userId: device.userId,
        deviceId: device.id,
        trustScore: newTrustScore,
      });

      return {
        success: true,
        deviceId: device.id,
        trustScore: newTrustScore,
        requiresAdditionalAuth,
      };
    } catch (error) {
      this.logger.error('Biometric authentication failed', { error });
      return {
        success: false,
        trustScore: device.trustScore,
        message: 'Authentication error occurred',
      };
    }
  }

  /**
   * Verify biometric data against stored template
   */
  private async verifyBiometricData(
    biometricData: string,
    device: BiometricDevice
  ): Promise<boolean> {
    try {
      // Decrypt the biometric data
      const decrypted = this.decrypt(biometricData);

      // In production, this would compare biometric templates
      // using specialized biometric matching algorithms
      // For now, we simulate the verification

      // Generate hash of biometric data
      const hash = crypto
        .createHash('sha256')
        .update(decrypted)
        .update(device.publicKey)
        .digest('hex');

      // In production, compare against stored template
      // Here we simulate a successful match
      return true;
    } catch (error) {
      this.logger.error('Biometric data verification failed', { error });
      return false;
    }
  }

  /**
   * Handle failed authentication attempt
   */
  private async handleFailedAttempt(device: BiometricDevice): Promise<void> {
    // Update trust score
    this.updateTrustScore(device, false);

    // Log failed attempt
    this.logger.warn('Failed biometric authentication attempt', {
      userId: device.userId,
      deviceId: device.id,
    });

    // In production, implement rate limiting and lockout mechanisms
  }

  /**
   * Calculate initial trust score for a new device
   */
  private calculateInitialTrustScore(
    request: BiometricEnrollmentRequest
  ): number {
    let score = 0.5; // Base score

    // Adjust based on device type
    const deviceTypeScores: Record<BiometricDevice['deviceType'], number> = {
      face: 0.15,
      fingerprint: 0.2,
      iris: 0.25,
      voice: 0.1,
      unknown: 0.05,
    };

    score += deviceTypeScores[request.deviceType];

    // Adjust based on platform
    const platformScores: Record<BiometricDevice['platform'], number> = {
      ios: 0.15,
      android: 0.1,
      windows: 0.1,
      macos: 0.15,
      linux: 0.05,
    };

    score += platformScores[request.platform];

    return Math.min(score, 1.0);
  }

  /**
   * Update trust score based on authentication result
   */
  private updateTrustScore(
    device: BiometricDevice,
    success: boolean
  ): number {
    const currentScore = device.trustScore;

    if (success) {
      // Increase trust score on successful auth
      device.trustScore = Math.min(currentScore + 0.05, 1.0);
    } else {
      // Decrease trust score on failed auth
      device.trustScore = Math.max(currentScore - 0.1, 0.0);

      // Deactivate device if trust score drops too low
      if (device.trustScore < 0.2) {
        device.isActive = false;
      }
    }

    return device.trustScore;
  }

  /**
   * Revoke biometric device
   */
  async revokeBiometricDevice(deviceId: string): Promise<boolean> {
    try {
      // In production, update database to mark device as inactive
      this.logger.info('Biometric device revoked', { deviceId });
      return true;
    } catch (error) {
      this.logger.error('Failed to revoke biometric device', { error });
      return false;
    }
  }

  /**
   * Get all biometric devices for a user
   */
  async getUserBiometricDevices(userId: string): Promise<BiometricDevice[]> {
    // In production, fetch from database
    return [];
  }

  /**
   * Encrypt biometric data
   */
  private encrypt(data: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.encryptionKey, iv);

    let encrypted = cipher.update(data, 'utf8', 'base64');
    encrypted += cipher.final('base64');

    const authTag = cipher.getAuthTag();

    // Combine IV + AuthTag + Encrypted Data
    return `${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted}`;
  }

  /**
   * Decrypt biometric data
   */
  private decrypt(encryptedData: string): string {
    const [ivBase64, authTagBase64, encrypted] = encryptedData.split(':');

    const iv = Buffer.from(ivBase64, 'base64');
    const authTag = Buffer.from(authTagBase64, 'base64');

    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      this.encryptionKey,
      iv
    );
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted, 'base64', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  /**
   * Generate unique device ID
   */
  private generateDeviceId(): string {
    return `bio_${crypto.randomBytes(16).toString('hex')}`;
  }

  /**
   * Validate biometric capability of device
   */
  validateBiometricCapability(userAgent: string, platform: string): boolean {
    // Check if platform/browser supports biometric authentication
    const supported = this.webAuthnService.validatePlatformSupport(userAgent);

    return supported;
  }

  /**
   * Generate biometric challenge for authentication
   */
  generateBiometricChallenge(): string {
    return crypto.randomBytes(32).toString('base64');
  }
}

export default BiometricService;
