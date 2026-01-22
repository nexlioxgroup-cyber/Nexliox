import { CaptioningWorker } from '../src/background-jobs/CaptioningWorker';
import { VideoService } from '../src/application/services/VideoService';
import { VideoRepository } from '../src/domain/repositories/VideoRepository';
import { Video } from '../src/domain/models/Video';

// Mock implementations
const mockVideoService = {
  requestCaptions: jest.fn()
} as unknown as VideoService;
const mockVideoRepository = {
  findVideosNeedingCaptioning: jest.fn()
} as unknown as VideoRepository;

describe('CaptioningWorker', () => {
  let captioningWorker: CaptioningWorker;
  let mockVideo: Video;

  beforeEach(() => {
    captioningWorker = new CaptioningWorker(mockVideoService, mockVideoRepository);
    
    mockVideo = {
      id: 'test-video-id',
      userId: 'test-user-id',
      title: 'Test Video',
      description: 'Test video description',
      duration: 300,
      storageRefs: {
        original: 'https://storage.example.com/test-video.mp4',
        transcoded: {},
        thumbnail: ''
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
    if (captioningWorker['workerInterval']) {
      captioningWorker.stop();
    }
  });

  describe('findVideosNeedingCaptioning', () => {
    it('should find videos needing captioning', async () => {
      // Setup
      const mockVideos = [mockVideo];
      (mockVideoRepository.findVideosNeedingCaptioning as jest.Mock).mockResolvedValue(mockVideos);

      // Execute
      const videos = await (captioningWorker as any).findVideosNeedingCaptioning();

      // Assert
      expect(mockVideoRepository.findVideosNeedingCaptioning).toHaveBeenCalledWith(expect.any(Date));
      expect(videos).toEqual(mockVideos);
    });
  });

  describe('processVideoCaptioning', () => {
    it('should process captioning for a video', async () => {
      // Setup
      (mockVideoService.requestCaptions as jest.Mock).mockResolvedValue({ status: 'processing' });

      // Execute
      await (captioningWorker as any).processVideoCaptioning(mockVideo);

      // Assert
      expect(mockVideoService.requestCaptions).toHaveBeenCalledWith(mockVideo.id);
    });
  });

  describe('processCaptioningRequests', () => {
    it('should process captioning requests for multiple videos', async () => {
      // Setup
      const mockVideos = [mockVideo, { ...mockVideo, id: 'test-video-id-2' }];
      (mockVideoRepository.findVideosNeedingCaptioning as jest.Mock).mockResolvedValue(mockVideos);
      (mockVideoService.requestCaptions as jest.Mock).mockResolvedValue({ status: 'processing' });

      // Execute
      await (captioningWorker as any).processCaptioningRequests();

      // Assert
      expect(mockVideoRepository.findVideosNeedingCaptioning).toHaveBeenCalledWith(expect.any(Date));
      expect(mockVideoService.requestCaptions).toHaveBeenCalledTimes(2);
    });
  });
});