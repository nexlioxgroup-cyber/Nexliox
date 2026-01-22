import crypto from 'crypto';
import { Logger } from '@nexliox/logger';
import { EventBusService } from '@nexliox/eventbus';

export interface DRMKey {
  id: string;
  videoId: string;
  keyId: string;
  keyValue: Buffer;
  iv: Buffer;
  algorithm: 'AES-128-CTR' | 'AES-256-CTR' | 'AES-128-CBC' | 'AES-256-CBC';
  createdAt: Date;
  expiresAt: Date;
  rotatedAt?: Date;
  version: number;
  isActive: boolean;
  metadata?: Record<string, any>;
}

export interface DRMPolicy {
  rotationIntervalHours: number;
  maxKeyAge: number;
  autoRotate: boolean;
  gracePeriodHours: number;
  notifyBeforeExpiry: number;
}

export interface KeyRotationResult {
  success: boolean;
  oldKeyId: string;
  newKeyId: string;
  rotatedAt: Date;
  gracePeriodEndsAt: Date;
}

export class DRMKeyRotationService {
  private readonly logger: Logger;
  private readonly eventBus: EventBusService;
  private readonly defaultPolicy: DRMPolicy;
  private rotationScheduler: NodeJS.Timeout | null = null;

  constructor(
    eventBus: EventBusService,
    defaultPolicy?: Partial<DRMPolicy>
  ) {
    this.logger = new Logger();
    this.eventBus = eventBus;
    this.defaultPolicy = {
      rotationIntervalHours: 24,
      maxKeyAge: 72,
      autoRotate: true,
      gracePeriodHours: 2,
      notifyBeforeExpiry: 6,
      ...defaultPolicy,
    };
  }

  /**
   * Initialize automatic key rotation scheduler
   */
  startAutoRotation(): void {
    if (this.rotationScheduler) {
      this.logger.warn('Auto rotation already started');
      return;
    }

    const intervalMs =
      this.defaultPolicy.rotationIntervalHours * 60 * 60 * 1000;

    this.rotationScheduler = setInterval(async () => {
      await this.rotateExpiredKeys();
    }, intervalMs);

    this.logger.info('DRM key auto-rotation started', {
      intervalHours: this.defaultPolicy.rotationIntervalHours,
    });
  }

  /**
   * Stop automatic key rotation
   */
  stopAutoRotation(): void {
    if (this.rotationScheduler) {
      clearInterval(this.rotationScheduler);
      this.rotationScheduler = null;
      this.logger.info('DRM key auto-rotation stopped');
    }
  }

  /**
   * Generate a new DRM key
   */
  async generateKey(
    videoId: string,
    algorithm: DRMKey['algorithm'] = 'AES-256-CTR',
    policy?: Partial<DRMPolicy>
  ): Promise<DRMKey> {
    try {
      const keyPolicy = { ...this.defaultPolicy, ...policy };
      const keySize = algorithm.includes('256') ? 32 : 16;

      const keyValue = crypto.randomBytes(keySize);
      const iv = crypto.randomBytes(16);
      const keyId = this.generateKeyId();

      const now = new Date();
      const expiresAt = new Date(
        now.getTime() + keyPolicy.rotationIntervalHours * 60 * 60 * 1000
      );

      const drmKey: DRMKey = {
        id: crypto.randomUUID(),
        videoId,
        keyId,
        keyValue,
        iv,
        algorithm,
        createdAt: now,
        expiresAt,
        version: 1,
        isActive: true,
        metadata: {
          policy: keyPolicy,
        },
      };

      this.logger.info('DRM key generated', {
        videoId,
        keyId,
        algorithm,
        expiresAt,
      });

      // Emit event
      this.eventBus.emit({
        type: 'drm.key.generated',
        payload: { videoId, keyId, expiresAt },
        timestamp: new Date(),
        source: 'DRMKeyRotationService',
      });

      return drmKey;
    } catch (error) {
      this.logger.error('Failed to generate DRM key', { error, videoId });
      throw new Error('DRM key generation failed');
    }
  }

  /**
   * Rotate a DRM key
   */
  async rotateKey(
    currentKey: DRMKey,
    policy?: Partial<DRMPolicy>
  ): Promise<KeyRotationResult> {
    try {
      const keyPolicy = { ...this.defaultPolicy, ...policy };

      // Generate new key with incremented version
      const newKey = await this.generateKey(
        currentKey.videoId,
        currentKey.algorithm,
        policy
      );
      newKey.version = currentKey.version + 1;

      // Mark old key as rotated but keep active during grace period
      const now = new Date();
      currentKey.rotatedAt = now;
      currentKey.isActive = true; // Keep active during grace period

      const gracePeriodEndsAt = new Date(
        now.getTime() + keyPolicy.gracePeriodHours * 60 * 60 * 1000
      );

      this.logger.info('DRM key rotated', {
        videoId: currentKey.videoId,
        oldKeyId: currentKey.keyId,
        newKeyId: newKey.keyId,
        gracePeriodEndsAt,
      });

      // Schedule deactivation of old key
      this.scheduleKeyDeactivation(currentKey, gracePeriodEndsAt);

      // Emit event
      this.eventBus.emit({
        type: 'drm.key.rotated',
        payload: {
          videoId: currentKey.videoId,
          oldKeyId: currentKey.keyId,
          newKeyId: newKey.keyId,
          gracePeriodEndsAt,
        },
        timestamp: new Date(),
        source: 'DRMKeyRotationService',
      });

      return {
        success: true,
        oldKeyId: currentKey.keyId,
        newKeyId: newKey.keyId,
        rotatedAt: now,
        gracePeriodEndsAt,
      };
    } catch (error) {
      this.logger.error('Failed to rotate DRM key', {
        error,
        videoId: currentKey.videoId,
      });
      throw new Error('DRM key rotation failed');
    }
  }

  /**
   * Rotate all keys for a specific video
   */
  async rotateVideoKeys(
    videoId: string,
    policy?: Partial<DRMPolicy>
  ): Promise<KeyRotationResult[]> {
    try {
      // Fetch all active keys for video from database
      const activeKeys = await this.getActiveKeysForVideo(videoId);

      const results: KeyRotationResult[] = [];

      for (const key of activeKeys) {
        const result = await this.rotateKey(key, policy);
        results.push(result);
      }

      this.logger.info('All video keys rotated', {
        videoId,
        count: results.length,
      });

      return results;
    } catch (error) {
      this.logger.error('Failed to rotate video keys', { error, videoId });
      throw new Error('Video key rotation failed');
    }
  }

  /**
   * Rotate all expired or expiring keys
   */
  async rotateExpiredKeys(): Promise<void> {
    try {
      const keys = await this.getKeysNeedingRotation();

      this.logger.info(`Found ${keys.length} keys needing rotation`);

      for (const key of keys) {
        try {
          await this.rotateKey(key);
        } catch (error) {
          this.logger.error('Failed to rotate key', {
            error,
            keyId: key.keyId,
          });
        }
      }
    } catch (error) {
      this.logger.error('Failed to rotate expired keys', { error });
    }
  }

  /**
   * Check if a key needs rotation
   */
  needsRotation(key: DRMKey, policy?: Partial<DRMPolicy>): boolean {
    const keyPolicy = { ...this.defaultPolicy, ...policy };
    const now = new Date();

    // Check if key is expired
    if (key.expiresAt <= now) {
      return true;
    }

    // Check if approaching expiry
    const hoursUntilExpiry =
      (key.expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilExpiry <= keyPolicy.notifyBeforeExpiry) {
      return true;
    }

    // Check max age
    const ageHours =
      (now.getTime() - key.createdAt.getTime()) / (1000 * 60 * 60);

    if (ageHours >= keyPolicy.maxKeyAge) {
      return true;
    }

    return false;
  }

  /**
   * Encrypt content with DRM key
   */
  encryptContent(content: Buffer, key: DRMKey): Buffer {
    try {
      const cipher = crypto.createCipheriv(
        this.getCipherAlgorithm(key.algorithm),
        key.keyValue,
        key.iv
      );

      const encrypted = Buffer.concat([
        cipher.update(content),
        cipher.final(),
      ]);

      return encrypted;
    } catch (error) {
      this.logger.error('Failed to encrypt content', { error });
      throw new Error('Content encryption failed');
    }
  }

  /**
   * Decrypt content with DRM key
   */
  decryptContent(encryptedContent: Buffer, key: DRMKey): Buffer {
    try {
      const decipher = crypto.createDecipheriv(
        this.getCipherAlgorithm(key.algorithm),
        key.keyValue,
        key.iv
      );

      const decrypted = Buffer.concat([
        decipher.update(encryptedContent),
        decipher.final(),
      ]);

      return decrypted;
    } catch (error) {
      this.logger.error('Failed to decrypt content', { error });
      throw new Error('Content decryption failed');
    }
  }

  /**
   * Revoke a DRM key immediately
   */
  async revokeKey(keyId: string): Promise<boolean> {
    try {
      // In production, update database to mark key as inactive
      this.logger.info('DRM key revoked', { keyId });

      // Emit event
      this.eventBus.emit({
        type: 'drm.key.revoked',
        payload: { keyId },
        timestamp: new Date(),
        source: 'DRMKeyRotationService',
      });

      return true;
    } catch (error) {
      this.logger.error('Failed to revoke key', { error, keyId });
      return false;
    }
  }

  /**
   * Get key statistics
   */
  async getKeyStatistics(videoId: string): Promise<{
    totalKeys: number;
    activeKeys: number;
    expiredKeys: number;
    rotatedKeys: number;
    oldestKey?: Date;
    newestKey?: Date;
  }> {
    // In production, query database for statistics
    return {
      totalKeys: 0,
      activeKeys: 0,
      expiredKeys: 0,
      rotatedKeys: 0,
    };
  }

  // Private helper methods

  private generateKeyId(): string {
    return crypto.randomBytes(16).toString('hex');
  }

  private getCipherAlgorithm(algorithm: DRMKey['algorithm']): string {
    const mapping: Record<DRMKey['algorithm'], string> = {
      'AES-128-CTR': 'aes-128-ctr',
      'AES-256-CTR': 'aes-256-ctr',
      'AES-128-CBC': 'aes-128-cbc',
      'AES-256-CBC': 'aes-256-cbc',
    };
    return mapping[algorithm];
  }

  private async getActiveKeysForVideo(videoId: string): Promise<DRMKey[]> {
    // In production, fetch from database
    return [];
  }

  private async getKeysNeedingRotation(): Promise<DRMKey[]> {
    // In production, query database for keys needing rotation
    return [];
  }

  private scheduleKeyDeactivation(
    key: DRMKey,
    deactivateAt: Date
  ): void {
    const delay = deactivateAt.getTime() - Date.now();

    if (delay > 0) {
      setTimeout(() => {
        key.isActive = false;
        this.eventBus.emit({
          type: 'drm.key.deactivated',
          payload: {
            keyId: key.keyId,
            videoId: key.videoId,
          },
          timestamp: new Date(),
          source: 'DRMKeyRotationService',
        });
        this.logger.info('DRM key deactivated after grace period', {
          keyId: key.keyId,
        });
      }, delay);
    }
  }
}

export default DRMKeyRotationService;
