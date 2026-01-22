import { DRMService, DRMConfig } from '../src/infrastructure/services/DRMService';
import { Video } from '../src/domain/models/Video';

describe('DRMService', () => {
  let drmService: DRMService;
  let mockConfig: DRMConfig;
  let mockVideo: Video;

  beforeEach(() => {
    mockConfig = {
      provider: 'widevine',
      licenseServerUrl: 'https://license.example.com',
      encryptionKey: 'test-key',
      keyId: 'test-key-id'
    };

    drmService = new DRMService(mockConfig);

    mockVideo = {
      id: 'test-video-id',
      userId: 'test-user-id',
      title: 'Test Video',
      description: 'Test video description',
      duration: 300,
      storageRefs: {
        original: 'https://storage.example.com/test-video.mp4',
        transcoded: {},
        thumbnail: 'https://storage.example.com/test-video-thumb.jpg'
      },
      captionsRef: '',
      viewCounts: {
        total: 100,
        credited: 90
      },
      status: 'published',
      visibility: 'public',
      createdAt: new Date(),
      updatedAt: new Date()
    };
  });

  describe('enableDRM', () => {
    it('should enable DRM for a video', async () => {
      const result = await drmService.enableDRM(mockVideo);

      expect(result.drm).toBeDefined();
      expect(result.drm?.enabled).toBe(true);
      expect(result.drm?.provider).toBe('widevine');
      expect(result.drm?.licenseUrl).toBe('https://license.example.com');
      expect(result.drm?.keyId).toBe('test-key-id');
    });

    it('should enable multi-DRM when configured', async () => {
      const multiConfig: DRMConfig = {
        provider: 'multi',
        licenseServerUrl: 'https://license.example.com',
        encryptionKey: 'test-key',
        keyId: 'test-key-id',
        widevineUrl: 'https://widevine.example.com',
        multiDrmConfig: {
          selectorUrl: 'https://selector.example.com'
        }
      };

      const multiDRMService = new DRMService(multiConfig);
      const result = await multiDRMService.enableDRM(mockVideo);

      expect(result.drm).toBeDefined();
      expect(result.drm?.enabled).toBe(true);
      expect(result.drm?.provider).toBe('multi');
      expect(result.drm?.licenseUrl).toBe('https://selector.example.com');
    });
  });

  describe('disableDRM', () => {
    it('should disable DRM for a video', async () => {
      // First enable DRM
      const videoWithDRM = await drmService.enableDRM(mockVideo);
      
      // Then disable DRM
      const result = await drmService.disableDRM(videoWithDRM);

      expect(result.drm).toBeDefined();
      expect(result.drm?.enabled).toBe(false);
      expect(result.drm?.provider).toBeUndefined();
      expect(result.drm?.licenseUrl).toBeUndefined();
      expect(result.drm?.keyId).toBeUndefined();
    });
  });

  describe('requiresDRM', () => {
    it('should return true for private videos', () => {
      mockVideo.visibility = 'private';
      expect(drmService.requiresDRM(mockVideo)).toBe(true);
    });

    it('should return true for followers_only videos', () => {
      mockVideo.visibility = 'followers_only';
      expect(drmService.requiresDRM(mockVideo)).toBe(true);
    });

    it('should return false for public videos with low view count', () => {
      mockVideo.visibility = 'public';
      mockVideo.viewCounts.total = 100;
      expect(drmService.requiresDRM(mockVideo)).toBe(false);
    });

    it('should return true for public videos with high view count (premium content)', () => {
      mockVideo.visibility = 'public';
      mockVideo.viewCounts.total = 15000;
      expect(drmService.requiresDRM(mockVideo)).toBe(true);
    });

    it('should return true for videos with sensitive keywords in title', () => {
      mockVideo.visibility = 'public';
      mockVideo.title = 'Confidential Business Meeting';
      mockVideo.viewCounts.total = 100;
      expect(drmService.requiresDRM(mockVideo)).toBe(true);
    });
  });

  describe('generateLicenseToken', () => {
    it('should generate a valid license token', async () => {
      const token = await drmService.generateLicenseToken('video123', 'user456', 'device789');
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.length).toBeGreaterThan(0);
    });
  });

  describe('validateLicenseToken', () => {
    it('should validate a valid license token', async () => {
      const token = await drmService.generateLicenseToken('video123', 'user456', 'device789');
      const isValid = await drmService.validateLicenseToken(token);
      
      expect(isValid).toBe(true);
    });

    it('should reject an invalid license token', async () => {
      const isValid = await drmService.validateLicenseToken('invalid-token');
      
      expect(isValid).toBe(false);
    });
  });
});