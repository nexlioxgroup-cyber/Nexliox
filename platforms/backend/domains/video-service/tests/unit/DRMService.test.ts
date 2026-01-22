import { DRMService } from '../../src/infrastructure/services/DRMService';
import { Video } from '../../src/domain/models/Video';

describe('DRMService', () => {
  let drmService: DRMService;
  let mockVideo: Video;

  beforeEach(() => {
    drmService = new DRMService({
      provider: 'widevine',
      licenseServerUrl: 'https://drm.nexliox.com/license',
      encryptionKey: 'test-encryption-key',
      keyId: 'test-key-id'
    });

    mockVideo = {
      id: 'video-123',
      userId: 'user-123',
      title: 'Test Video',
      description: 'This is a test video',
      duration: 120,
      storageRefs: {
        original: 's3://bucket/videos/video-123/original.mp4',
        transcoded: {
          '720p': 's3://bucket/videos/video-123/720p.mp4'
        },
        thumbnail: 's3://bucket/videos/video-123/thumb.jpg'
      },
      captionsRef: 's3://bucket/videos/video-123/captions.srt',
      viewCounts: {
        total: 0,
        credited: 0
      },
      drm: {
        enabled: false
      },
      status: 'published',
      visibility: 'private',
      createdAt: new Date(),
      updatedAt: new Date()
    };
  });

  describe('enableDRM', () => {
    it('should enable DRM for a video', async () => {
      const updatedVideo = await drmService.enableDRM(mockVideo);

      expect(updatedVideo.drm!.enabled).toBe(true);
      expect(updatedVideo.drm!.provider).toBe('widevine');
      expect(updatedVideo.drm!.licenseUrl).toBe('https://drm.nexliox.com/license');
      expect(updatedVideo.drm!.keyId).toBe('test-key-id');
      expect(updatedVideo.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('disableDRM', () => {
    it('should disable DRM for a video', async () => {
      // First enable DRM
      const videoWithDRM = await drmService.enableDRM(mockVideo);
      
      // Then disable DRM
      const updatedVideo = await drmService.disableDRM(videoWithDRM);

      expect(updatedVideo.drm!.enabled).toBe(false);
      expect(updatedVideo.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('requiresDRM', () => {
    it('should return true for private videos', () => {
      const result = drmService.requiresDRM(mockVideo);
      expect(result).toBe(true);
    });

    it('should return false for public videos', () => {
      const publicVideo = { ...mockVideo, visibility: 'public' } as Video;
      const result = drmService.requiresDRM(publicVideo);
      expect(result).toBe(false);
    });

    it('should return true for followers_only videos', () => {
      const followersVideo = { ...mockVideo, visibility: 'followers_only' } as Video;
      const result = drmService.requiresDRM(followersVideo);
      expect(result).toBe(true);
    });
  });

  describe('generateLicenseToken', () => {
    it('should generate a DRM license token', async () => {
      const token = await drmService.generateLicenseToken('video-123', 'user-123', 'device-123');

      expect(token).toBeDefined();
      // Token should be a base64 encoded string
      expect(typeof token).toBe('string');
      // Should be able to decode it
      expect(() => Buffer.from(token, 'base64').toString('utf-8')).not.toThrow();
    });
  });

  describe('validateLicenseToken', () => {
    it('should validate a valid DRM license token', async () => {
      // Generate a real token first
      const token = await drmService.generateLicenseToken('video-123', 'user-123', 'device-123');
      const result = await drmService.validateLicenseToken(token);

      expect(result).toBe(true);
    });

    it('should return false for an invalid DRM license token', async () => {
      const token = 'invalid_token';
      const result = await drmService.validateLicenseToken(token);

      expect(result).toBe(false);
    });
  });
});