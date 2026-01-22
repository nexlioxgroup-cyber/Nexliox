import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DRMKeyEntity } from '../entities/drm-key.entity';
import { VideoEntity } from '../../domain/entities/video.entity';
import { EncryptionService } from '../encryption/encryption.service';
import { LoggerService } from '@nexliox/logger';

export interface DRMKey {
  id: string;
  keyMaterial: Buffer;
  createdAt: Date;
  expiresAt: Date;
  status: 'ACTIVE' | 'DEPRECATED' | 'EXPIRED';
  keyProvider: 'WIDEVINE' | 'FAIRPLAY' | 'PLAYREADY';
}

@Injectable()
export class DRMKeyRotationService {
  private readonly logger: Logger;

  constructor(
    @InjectRepository(DRMKeyEntity)
    private readonly drmKeyRepository: Repository<DRMKeyEntity>,
    @InjectRepository(VideoEntity)
    private readonly videoRepository: Repository<VideoEntity>,
    private readonly encryptionService: EncryptionService,
    private readonly eventEmitter: EventEmitter2,
    private readonly loggerService: LoggerService,
  ) {
    this.logger = new Logger(DRMKeyRotationService.name);
  }

  /**
   * Scheduled task: Rotate DRM keys every day at 2 AM UTC
   * Identifies expiring keys and initiates re-encryption
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async rotateExpiredKeys(): Promise<void> {
    this.logger.log('Starting scheduled DRM key rotation...');
    const startTime = Date.now();

    try {
      // Find keys expiring within 7 days
      const expiringDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const expiringKeys = await this.drmKeyRepository.find({
        where: [
          { status: 'ACTIVE', expiresAt: expiringDate },
          { status: 'DEPRECATED', expiresAt: new Date() },
        ],
      });

      if (expiringKeys.length === 0) {
        this.logger.log('No expiring DRM keys found');
        return;
      }

      this.logger.log(`Found ${expiringKeys.length} expiring DRM keys`);

      // Process each expiring key
      const rotationResults = await Promise.allSettled(
        expiringKeys.map(key => this.rotateKey(key)),
      );

      // Log results
      const successCount = rotationResults.filter(r => r.status === 'fulfilled').length;
      const failureCount = rotationResults.filter(r => r.status === 'rejected').length;

      this.logger.log(
        `DRM key rotation completed: ${successCount} succeeded, ${failureCount} failed (${Date.now() - startTime}ms)`,
      );

      // Publish rotation completion event
      this.eventEmitter.emit('drm.keys.rotated', {
        timestamp: new Date(),
        rotatedCount: successCount,
        failedCount: failureCount,
        duration: Date.now() - startTime,
      });

      await this.loggerService.log({
        level: 'info',
        service: 'video-service',
        action: 'DRM_KEY_ROTATION',
        details: {
          rotatedCount: successCount,
          failedCount: failureCount,
          duration: Date.now() - startTime,
        },
      });
    } catch (error) {
      this.logger.error(`DRM key rotation failed: ${error.message}`, error.stack);
      await this.loggerService.log({
        level: 'error',
        service: 'video-service',
        action: 'DRM_KEY_ROTATION_FAILED',
        details: { error: error.message },
      });
    }
  }

  /**
   * Rotate a single DRM key and re-encrypt all affected content
   */
  private async rotateKey(oldKey: DRMKeyEntity): Promise<void> {
    this.logger.log(`Rotating DRM key: ${oldKey.id}`);

    const keyRotationStartTime = Date.now();

    try {
      // Generate new key for each DRM provider
      const newWideVineKey = await this.generateKeyForProvider('WIDEVINE');
      const newFairPlayKey = await this.generateKeyForProvider('FAIRPLAY');
      const newPlayReadyKey = await this.generateKeyForProvider('PLAYREADY');

      // Save new keys
      await Promise.all([
        this.drmKeyRepository.save(newWideVineKey),
        this.drmKeyRepository.save(newFairPlayKey),
        this.drmKeyRepository.save(newPlayReadyKey),
      ]);

      this.logger.log(
        `Generated new keys: WideVine=${newWideVineKey.id}, FairPlay=${newFairPlayKey.id}, PlayReady=${newPlayReadyKey.id}`,
      );

      // Find all videos encrypted with old key
      const affectedVideos = await this.videoRepository.find({
        where: { drmKeyId: oldKey.id },
      });

      if (affectedVideos.length === 0) {
        this.logger.log(`No videos affected by key rotation for ${oldKey.id}`);
        await this.deprecateKey(oldKey.id);
        return;
      }

      this.logger.log(`Found ${affectedVideos.length} videos to re-encrypt`);

      // Re-encrypt videos in batches
      const batchSize = 10;
      for (let i = 0; i < affectedVideos.length; i += batchSize) {
        const batch = affectedVideos.slice(i, i + batchSize);
        await Promise.allSettled(
          batch.map(video =>
            this.reEncryptVideo(
              video,
              oldKey,
              newWideVineKey,
              newFairPlayKey,
              newPlayReadyKey,
            ),
          ),
        );

        this.logger.log(
          `Re-encrypted batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(affectedVideos.length / batchSize)}`,
        );
      }

      // Deprecate old key
      await this.deprecateKey(oldKey.id);

      this.logger.log(
        `Successfully rotated key ${oldKey.id} (${Date.now() - keyRotationStartTime}ms)`,
      );

      // Publish event
      this.eventEmitter.emit('drm.key.rotated', {
        oldKeyId: oldKey.id,
        newKeyIds: [newWideVineKey.id, newFairPlayKey.id, newPlayReadyKey.id],
        videosAffected: affectedVideos.length,
        duration: Date.now() - keyRotationStartTime,
      });
    } catch (error) {
      this.logger.error(`Failed to rotate key ${oldKey.id}: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Generate a new DRM key for a specific provider
   */
  private async generateKeyForProvider(provider: 'WIDEVINE' | 'FAIRPLAY' | 'PLAYREADY'): Promise<DRMKeyEntity> {
    const keyMaterial = await this.encryptionService.generateRandomBytes(32);

    const newKey = new DRMKeyEntity();
    newKey.keyMaterial = keyMaterial;
    newKey.keyProvider = provider;
    newKey.status = 'ACTIVE';
    newKey.createdAt = new Date();
    newKey.expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // 90 days

    return newKey;
  }

  /**
   * Re-encrypt a video with new keys
   */
  private async reEncryptVideo(
    video: VideoEntity,
    oldKey: DRMKeyEntity,
    newWideVineKey: DRMKeyEntity,
    newFairPlayKey: DRMKeyEntity,
    newPlayReadyKey: DRMKeyEntity,
  ): Promise<void> {
    try {
      // Decrypt video manifest with old key
      const decryptedManifest = await this.encryptionService.decrypt(
        video.encryptedManifest,
        oldKey.keyMaterial,
      );

      // Re-encrypt with new keys for each provider
      const reEncryptedManifests = {
        widevine: await this.encryptionService.encrypt(decryptedManifest, newWideVineKey.keyMaterial),
        fairplay: await this.encryptionService.encrypt(decryptedManifest, newFairPlayKey.keyMaterial),
        playready: await this.encryptionService.encrypt(decryptedManifest, newPlayReadyKey.keyMaterial),
      };

      // Update video record with new encrypted manifests
      video.encryptedManifest = reEncryptedManifests.widevine;
      video.drmKeyId = newWideVineKey.id;
      video.additionalDrmKeys = {
        fairplay: {
          keyId: newFairPlayKey.id,
          encryptedManifest: reEncryptedManifests.fairplay,
        },
        playready: {
          keyId: newPlayReadyKey.id,
          encryptedManifest: reEncryptedManifests.playready,
        },
      };
      video.rotatedAt = new Date();

      await this.videoRepository.save(video);

      this.logger.log(`Re-encrypted video ${video.id}`);
    } catch (error) {
      this.logger.error(`Failed to re-encrypt video ${video.id}: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Deprecate a DRM key after rotation is complete
   */
  private async deprecateKey(keyId: string): Promise<void> {
    const key = await this.drmKeyRepository.findOne({ where: { id: keyId } });

    if (!key) {
      throw new Error(`DRM key not found: ${keyId}`);
    }

    key.status = 'DEPRECATED';
    await this.drmKeyRepository.save(key);

    this.logger.log(`Deprecated DRM key: ${keyId}`);
    this.eventEmitter.emit('drm.key.deprecated', { keyId });
  }

  /**
   * Get current DRM key by provider
   */
  async getActiveKeyByProvider(provider: 'WIDEVINE' | 'FAIRPLAY' | 'PLAYREADY'): Promise<DRMKeyEntity> {
    const key = await this.drmKeyRepository.findOne({
      where: { keyProvider: provider, status: 'ACTIVE' },
      order: { createdAt: 'DESC' },
    });

    if (!key) {
      throw new Error(`No active DRM key found for provider: ${provider}`);
    }

    return key;
  }

  /**
   * Check DRM key expiration status
   */
  async getKeyExpirationStatus(): Promise<{
    active: number;
    deprecated: number;
    expiredSoon: number;
    expired: number;
  }> {
    const now = new Date();
    const soonExpiringDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const [activeKeys, deprecatedKeys, expiredKeys] = await Promise.all([
      this.drmKeyRepository.count({ where: { status: 'ACTIVE' } }),
      this.drmKeyRepository.count({ where: { status: 'DEPRECATED' } }),
      this.drmKeyRepository.count({ where: { status: 'EXPIRED' } }),
    ]);

    const expiredSoonKeys = await this.drmKeyRepository.count({
      where: [
        { status: 'ACTIVE', expiresAt: soonExpiringDate },
        { status: 'DEPRECATED', expiresAt: soonExpiringDate },
      ],
    });

    return {
      active: activeKeys,
      deprecated: deprecatedKeys,
      expiredSoon: expiredSoonKeys,
      expired: expiredKeys,
    };
  }

  /**
   * Force immediate key rotation (for emergency purposes)
   */
  async forceKeyRotation(keyId: string): Promise<void> {
    this.logger.warn(`Force rotating DRM key: ${keyId}`);

    const key = await this.drmKeyRepository.findOne({ where: { id: keyId } });

    if (!key) {
      throw new Error(`DRM key not found: ${keyId}`);
    }

    await this.rotateKey(key);
    this.logger.log(`Force rotation completed for key: ${keyId}`);
  }
}
