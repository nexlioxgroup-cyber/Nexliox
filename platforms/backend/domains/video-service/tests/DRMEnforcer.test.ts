import { DRMEnforcer } from '../src/background-jobs/DRMEnforcer';
import { VideoService } from '../src/application/services/VideoService';
import { Video } from '../src/domain/models/Video';
import { DRMService } from '../src/infrastructure/services/DRMService';
import { VideoRepository } from '../src/domain/repositories/VideoRepository';

// Mock implementations
const mockVideoService = {
  enableDRMForVideo: jest.fn(),
  disableDRMForVideo: jest.fn()
} as unknown as VideoService;

const mockVideoRepository = {
  findVideosNeedingDRM: jest.fn(),
  update: jest.fn()
} as unknown as VideoRepository;

const mockDRMService = {
  requiresDRM: jest.fn(),
  enableDRM: jest.fn(),
  disableDRM: jest.fn()
} as unknown as DRMService;

describe('DRMEnforcer', () => {
  let drmEnforcer: DRMEnforcer;
  let mockVideo: Video;

  beforeEach(() => {
    drmEnforcer = new DRMEnforcer(mockVideoService, mockVideoRepository, mockDRMService);
    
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

  afterEach(() => {
    jest.clearAllMocks();
    if (drmEnforcer['enforcementInterval']) {
      drmEnforcer.stop();
    }
  });

  describe('applyDRMIfNeeded', () => {
    it('should enable DRM when required and not already enabled', async () => {
      // Setup
      mockVideo.drm = { enabled: false };
      (mockDRMService.requiresDRM as jest.Mock).mockReturnValue(true);
      (mockDRMService.enableDRM as jest.Mock).mockResolvedValue({
        ...mockVideo,
        drm: { enabled: true, provider: 'widevine', licenseUrl: 'https://license.example.com', keyId: 'key123' }
      });
      (mockVideoRepository.update as jest.Mock).mockResolvedValue(undefined);

      // Execute
      await drmEnforcer.applyDRMIfNeeded(mockVideo);

      // Assert
      expect(mockDRMService.requiresDRM).toHaveBeenCalledWith(mockVideo);
      expect(mockDRMService.enableDRM).toHaveBeenCalledWith(mockVideo);
      expect(mockVideoRepository.update).toHaveBeenCalledWith(
        mockVideo.id,
        expect.objectContaining({
          drm: { enabled: true, provider: 'widevine', licenseUrl: 'https://license.example.com', keyId: 'key123' }
        })
      );
    });

    it('should disable DRM when not required but currently enabled', async () => {
      // Setup
      mockVideo.drm = { enabled: true, provider: 'widevine' };
      (mockDRMService.requiresDRM as jest.Mock).mockReturnValue(false);
      (mockDRMService.disableDRM as jest.Mock).mockResolvedValue({
        ...mockVideo,
        drm: { enabled: false }
      });
      (mockVideoRepository.update as jest.Mock).mockResolvedValue(undefined);

      // Execute
      await drmEnforcer.applyDRMIfNeeded(mockVideo);

      // Assert
      expect(mockDRMService.requiresDRM).toHaveBeenCalledWith(mockVideo);
      expect(mockDRMService.disableDRM).toHaveBeenCalledWith(mockVideo);
      expect(mockVideoRepository.update).toHaveBeenCalledWith(
        mockVideo.id,
        expect.objectContaining({
          drm: { enabled: false }
        })
      );
    });

    it('should not make changes when DRM state is correct', async () => {
      // Setup
      mockVideo.drm = { enabled: true, provider: 'widevine' };
      (mockDRMService.requiresDRM as jest.Mock).mockReturnValue(true);

      // Execute
      await drmEnforcer.applyDRMIfNeeded(mockVideo);

      // Assert
      expect(mockDRMService.requiresDRM).toHaveBeenCalledWith(mockVideo);
      expect(mockDRMService.enableDRM).not.toHaveBeenCalled();
      expect(mockDRMService.disableDRM).not.toHaveBeenCalled();
      expect(mockVideoRepository.update).not.toHaveBeenCalled();
    });
  });

  describe('findVideosNeedingDRM', () => {
    it('should find videos needing DRM', async () => {
      // Setup
      const since = new Date(Date.now() - 3600000); // 1 hour ago
      const mockVideos = [mockVideo];
      (mockVideoRepository.findVideosNeedingDRM as jest.Mock).mockResolvedValue(mockVideos);

      // Execute
      const videos = await (drmEnforcer as any).findVideosNeedingDRM(since);

      // Assert
      expect(mockVideoRepository.findVideosNeedingDRM).toHaveBeenCalledWith(since);
      expect(videos).toEqual(mockVideos);
    });
  });

  describe('processVideosForDRM', () => {
    it('should process multiple videos for DRM', async () => {
      // Setup
      const mockVideos = [mockVideo, {...mockVideo, id: 'test-video-id-2'}];
      (drmEnforcer.applyDRMIfNeeded as jest.Mock).mockResolvedValue(undefined);

      // Execute
      await drmEnforcer.processVideosForDRM(mockVideos);

      // Assert
      expect(drmEnforcer.applyDRMIfNeeded).toHaveBeenCalledTimes(2);
      expect(drmEnforcer.applyDRMIfNeeded).toHaveBeenCalledWith(mockVideos[0]);
      expect(drmEnforcer.applyDRMIfNeeded).toHaveBeenCalledWith(mockVideos[1]);
    });
  });
});