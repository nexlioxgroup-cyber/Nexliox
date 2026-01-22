import { ThumbnailGenerator } from '../src/background-jobs/ThumbnailGenerator';
import { VideoService } from '../src/application/services/VideoService';
import { FFmpegService } from '../src/infrastructure/services/FFmpegService';
import { StorageService } from '../src/infrastructure/services/StorageService';
import { VideoRepository } from '../src/domain/repositories/VideoRepository';
import { Video } from '../src/domain/models/Video';

// Mock implementations
const mockVideoService = {} as VideoService;
const mockFFmpegService = {
  generateThumbnail: jest.fn(),
  generateWaveform: jest.fn()
} as unknown as FFmpegService;
const mockStorageService = {
  generateTempFilePath: jest.fn(),
  downloadFile: jest.fn(),
  uploadFile: jest.fn(),
  getDownloadUrl: jest.fn()
} as unknown as StorageService;
const mockVideoRepository = {
  findVideosNeedingAssets: jest.fn(),
  update: jest.fn()
} as unknown as VideoRepository;

describe('ThumbnailGenerator', () => {
  let thumbnailGenerator: ThumbnailGenerator;
  let mockVideo: Video;

  beforeEach(() => {
    thumbnailGenerator = new ThumbnailGenerator(
      mockVideoService,
      mockFFmpegService,
      mockStorageService,
      mockVideoRepository
    );
    
    mockVideo = {
      id: 'test-video-id',
      userId: 'test-user-id',
      title: 'Test Video',
      description: 'Test video description',
      duration: 300,
      storageRefs: {
        original: 's3://video-storage/originals/test-video-id',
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
    if (thumbnailGenerator['generationInterval']) {
      thumbnailGenerator.stop();
    }
  });

  describe('generateVideoThumbnails', () => {
    it('should generate thumbnails for a video', async () => {
      // Setup
      (mockStorageService.generateTempFilePath as jest.Mock)
        .mockReturnValueOnce('/tmp/thumbnail-test-video-id-0')
        .mockReturnValueOnce('/tmp/thumbnail-test-video-id-1')
        .mockReturnValueOnce('/tmp/thumbnail-test-video-id-2');
      
      (mockFFmpegService.generateThumbnail as jest.Mock)
        .mockResolvedValueOnce('/tmp/generated-thumbnail-0.jpg')
        .mockResolvedValueOnce('/tmp/generated-thumbnail-1.jpg')
        .mockResolvedValueOnce('/tmp/generated-thumbnail-2.jpg');
      
      (mockStorageService.uploadFile as jest.Mock).mockResolvedValue(undefined);
      (mockStorageService.getDownloadUrl as jest.Mock).mockResolvedValue('https://storage.example.com/thumbnails/test-video-id_0.jpg');
      (mockVideoRepository.update as jest.Mock).mockResolvedValue(undefined);

      // Execute
      await thumbnailGenerator.generateVideoThumbnails(mockVideo);

      // Assert
      expect(mockStorageService.downloadFile).toHaveBeenCalledWith(
        'originals/test-video-id',
        '/tmp/thumbnail-test-video-id-0'
      );
      
      expect(mockFFmpegService.generateThumbnail).toHaveBeenCalledTimes(3);
      expect(mockStorageService.uploadFile).toHaveBeenCalledTimes(3);
      expect(mockVideoRepository.update).toHaveBeenCalledWith(
        mockVideo.id,
        expect.objectContaining({
          storageRefs: expect.objectContaining({
            thumbnail: 'https://storage.example.com/thumbnails/test-video-id_0.jpg',
            transcoded: expect.objectContaining({
              thumbnails: expect.any(String)
            })
          })
        })
      );
    });
  });

  describe('generateVideoWaveform', () => {
    it('should generate waveform for a video', async () => {
      // Setup
      (mockStorageService.generateTempFilePath as jest.Mock)
        .mockReturnValueOnce('/tmp/waveform-test-video-id');
      
      (mockFFmpegService.generateWaveform as jest.Mock)
        .mockResolvedValueOnce('/tmp/generated-waveform.png');
      
      (mockStorageService.uploadFile as jest.Mock).mockResolvedValue(undefined);
      (mockStorageService.getDownloadUrl as jest.Mock).mockResolvedValue('https://storage.example.com/waveforms/test-video-id.png');
      (mockVideoRepository.update as jest.Mock).mockResolvedValue(undefined);

      // Execute
      await thumbnailGenerator.generateVideoWaveform(mockVideo);

      // Assert
      expect(mockStorageService.downloadFile).toHaveBeenCalledWith(
        'originals/test-video-id',
        '/tmp/waveform-test-video-id'
      );
      
      expect(mockFFmpegService.generateWaveform).toHaveBeenCalledTimes(1);
      expect(mockStorageService.uploadFile).toHaveBeenCalledTimes(1);
      expect(mockVideoRepository.update).toHaveBeenCalledWith(
        mockVideo.id,
        expect.objectContaining({
          storageRefs: expect.objectContaining({
            transcoded: expect.objectContaining({
              waveform: 'https://storage.example.com/waveforms/test-video-id.png'
            })
          })
        })
      );
    });
  });
});