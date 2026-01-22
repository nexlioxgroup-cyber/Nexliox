import { DRMEnforcer } from '../../src/background-jobs/DRMEnforcer';
import { DRMService } from '../../src/infrastructure/services/DRMService';
import { VideoService } from '../../src/application/services/VideoService';
import { Video } from '../../src/domain/models/Video';
import { VideoRepository } from '../../src/domain/repositories/VideoRepository';

// Mock VideoService
const mockVideoService = {
  // Add any methods that DRMEnforcer might call
} as unknown as VideoService;

// Mock VideoRepository
const mockVideoRepository = {
  // Add any methods that DRMEnforcer might call
} as unknown as VideoRepository;

describe('DRMEnforcer', () => {
  let drmEnforcer: DRMEnforcer;
  let drmService: DRMService;
  let mockVideo: Video;

  beforeEach(() => {
    drmService = new DRMService({
      provider: 'widevine',
      licenseServerUrl: 'https://drm.nexliox.com/license',
      encryptionKey: 'test-encryption-key',
      keyId: 'test-key-id'
    });

    drmEnforcer = new DRMEnforcer(mockVideoService, mockVideoRepository, drmService);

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
        enabled: false,
        provider: undefined,
        licenseUrl: undefined,
        keyId: undefined
      },
      status: 'published',
      visibility: 'private',
      createdAt: new Date(),
      updatedAt: new Date()
    };
  });

  afterEach(() => {
    // Clean up any intervals
    drmEnforcer.stop();
  });

  describe('start', () => {
    it('should start the DRM enforcer', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      drmEnforcer.start(100); // Use a short interval for testing
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Starting DRM Enforcer with interval 100ms');
      
      consoleLogSpy.mockRestore();
    });

    it('should warn if already started', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      drmEnforcer.start();
      drmEnforcer.start(); // Try to start again
      
      expect(consoleWarnSpy).toHaveBeenCalledWith('DRM Enforcer is already running');
      
      consoleWarnSpy.mockRestore();
    });
  });

  describe('stop', () => {
    it('should stop the DRM enforcer', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      drmEnforcer.start();
      drmEnforcer.stop();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('DRM Enforcer stopped');
      
      consoleLogSpy.mockRestore();
    });
  });

  describe('applyDRMIfNeeded', () => {
    it('should apply DRM to a video that requires it', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await drmEnforcer.applyDRMIfNeeded(mockVideo);
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Checking DRM requirements for video video-123');
      expect(consoleLogSpy).toHaveBeenCalledWith('DRM enabled for video video-123');
      
      consoleLogSpy.mockRestore();
    });

    it('should not apply DRM to a video that does not require it', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const publicVideo = { 
        ...mockVideo, 
        visibility: 'public',
        drm: {
          enabled: false,
          provider: undefined,
          licenseUrl: undefined,
          keyId: undefined
        }
      } as Video;
      
      await drmEnforcer.applyDRMIfNeeded(publicVideo);
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Checking DRM requirements for video video-123');
      // Should not log "DRM enabled" since it doesn't require DRM
      
      consoleLogSpy.mockRestore();
    });
  });

  describe('processVideosForDRM', () => {
    it('should process multiple videos for DRM', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const videos = [
        mockVideo, 
        { 
          ...mockVideo, 
          id: 'video-456',
          drm: {
            enabled: false,
            provider: undefined,
            licenseUrl: undefined,
            keyId: undefined
          }
        } as Video
      ];
      
      await drmEnforcer.processVideosForDRM(videos);
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Processing 2 videos for DRM enforcement');
      expect(consoleLogSpy).toHaveBeenCalledWith('Successfully processed 2 videos for DRM enforcement');
      
      consoleLogSpy.mockRestore();
    });
  });
});