import { ThumbnailGenerator } from '../../src/background-jobs/ThumbnailGenerator';
import { VideoService } from '../../src/application/services/VideoService';
import { FFmpegService } from '../../src/infrastructure/services/FFmpegService';
import { StorageService } from '../../src/infrastructure/services/StorageService';
import { VideoRepository } from '../../src/domain/repositories/VideoRepository';
import { Video } from '../../src/domain/models/Video';

// Mock implementations
const mockVideoService = {} as VideoService;
const mockFFmpegService = {
  generateThumbnail: jest.fn().mockImplementation((inputPath, outputPath, timestamp) => {
    return Promise.resolve(`${outputPath}_thumbnail.jpg`);
  }),
  generateWaveform: jest.fn().mockImplementation((inputPath, outputPath) => {
    return Promise.resolve(`${outputPath}_waveform.png`);
  })
} as unknown as FFmpegService;
const mockStorageService = {
  downloadFile: jest.fn().mockResolvedValue(undefined),
  uploadFile: jest.fn().mockResolvedValue('https://storage.example.com/thumbnails/video-123_0.jpg'),
  getDownloadUrl: jest.fn().mockResolvedValue('https://storage.example.com/thumbnails/video-123_0.jpg'),
  generateTempFilePath: jest.fn().mockImplementation((prefix) => `/tmp/${prefix}-12345`)
} as unknown as StorageService;
const mockVideoRepository = {
  update: jest.fn().mockResolvedValue({})
} as unknown as VideoRepository;

describe('ThumbnailGenerator', () => {
  let thumbnailGenerator: ThumbnailGenerator;

  beforeEach(() => {
    thumbnailGenerator = new ThumbnailGenerator(
      mockVideoService,
      mockFFmpegService,
      mockStorageService,
      mockVideoRepository
    );
    
    // Clear mocks
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should create a thumbnail generator with correct properties', () => {
      const generator = new ThumbnailGenerator(
        mockVideoService,
        mockFFmpegService,
        mockStorageService,
        mockVideoRepository
      );
      
      expect(generator).toBeDefined();
    });
  });

  describe('generateVideoThumbnails', () => {
    it('should generate thumbnails for a video', async () => {
      const video: Video = {
        id: 'video-123',
        userId: 'user-123',
        title: 'Test Video',
        description: 'Test Description',
        duration: 0,
        storageRefs: {
          original: 's3://video-storage/originals/video-123',
          transcoded: {},
          thumbnail: ''
        },
        captionsRef: '',
        viewCounts: {
          total: 0,
          credited: 0
        },
        status: 'processing',
        visibility: 'private',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockStorageService.generateTempFilePath = jest.fn()
        .mockReturnValueOnce('/tmp/video-video-123')
        .mockReturnValueOnce('/tmp/thumbnail-video-123-0-12345')
        .mockReturnValueOnce('/tmp/thumbnail-video-123-1-12345')
        .mockReturnValueOnce('/tmp/thumbnail-video-123-2-12345');

      mockStorageService.getDownloadUrl = jest.fn().mockResolvedValue('https://storage.example.com/thumbnails/video-123_0.jpg');
      
      await thumbnailGenerator.generateVideoThumbnails(video);
      
      expect(mockStorageService.downloadFile).toHaveBeenCalledWith(
        'originals/video-123',
        '/tmp/video-video-123'
      );
      
      expect(mockFFmpegService.generateThumbnail).toHaveBeenCalledTimes(3);
      expect(mockStorageService.uploadFile).toHaveBeenCalledTimes(3);
      expect(mockVideoRepository.update).toHaveBeenCalledWith('video-123', {
        storageRefs: {
          original: 's3://video-storage/originals/video-123',
          transcoded: {},
          thumbnail: 'https://storage.example.com/thumbnails/video-123_0.jpg'
        },
        updatedAt: expect.any(Date)
      });
    });
  });

  describe('generateVideoWaveform', () => {
    it('should generate waveform for a video', async () => {
      const video: Video = {
        id: 'video-123',
        userId: 'user-123',
        title: 'Test Video',
        description: 'Test Description',
        duration: 0,
        storageRefs: {
          original: 's3://video-storage/originals/video-123',
          transcoded: {},
          thumbnail: ''
        },
        captionsRef: '',
        viewCounts: {
          total: 0,
          credited: 0
        },
        status: 'processing',
        visibility: 'private',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockStorageService.generateTempFilePath = jest.fn()
        .mockReturnValueOnce('/tmp/video-video-123')
        .mockReturnValueOnce('/tmp/waveform-video-123-12345');

      mockStorageService.getDownloadUrl = jest.fn().mockResolvedValue('https://storage.example.com/waveforms/video-123.png');
      
      await thumbnailGenerator.generateVideoWaveform(video);
      
      expect(mockStorageService.downloadFile).toHaveBeenCalledWith(
        'originals/video-123',
        '/tmp/video-video-123'
      );
      
      expect(mockFFmpegService.generateWaveform).toHaveBeenCalledWith(
        '/tmp/video-video-123',
        '/tmp/waveform-video-123-12345'
      );
      
      expect(mockStorageService.uploadFile).toHaveBeenCalledWith(
        '/tmp/waveform-video-123-12345_waveform.png',
        'waveforms/video-123.png'
      );
      
      expect(mockVideoRepository.update).toHaveBeenCalledWith('video-123', {
        storageRefs: {
          original: 's3://video-storage/originals/video-123',
          transcoded: {
            waveform: 'waveforms/video-123.png'
          },
          thumbnail: ''
        },
        updatedAt: expect.any(Date)
      });
    });
  });

  describe('downloadVideo', () => {
    it('should download video from storage', async () => {
      const video: Video = {
        id: 'video-123',
        userId: 'user-123',
        title: 'Test Video',
        description: 'Test Description',
        duration: 0,
        storageRefs: {
          original: 's3://video-storage/originals/video-123',
          transcoded: {},
          thumbnail: ''
        },
        captionsRef: '',
        viewCounts: {
          total: 0,
          credited: 0
        },
        status: 'processing',
        visibility: 'private',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockStorageService.generateTempFilePath = jest.fn().mockReturnValue('/tmp/video-video-123');
      
      const result = await (thumbnailGenerator as any).downloadVideo(video);
      
      expect(result).toBe('/tmp/video-video-123');
      expect(mockStorageService.downloadFile).toHaveBeenCalledWith(
        'originals/video-123',
        '/tmp/video-video-123'
      );
    });
  });
});