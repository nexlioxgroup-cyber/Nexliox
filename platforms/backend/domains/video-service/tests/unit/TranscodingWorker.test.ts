import { TranscodingWorker } from '../../src/background-jobs/TranscodingWorker';
import { VideoService } from '../../src/application/services/VideoService';
import { FFmpegService } from '../../src/infrastructure/services/FFmpegService';
import { StorageService } from '../../src/infrastructure/services/StorageService';
import { TranscodingJobRepository } from '../../src/domain/repositories/TranscodingJobRepository';
import { VideoRepository } from '../../src/domain/repositories/VideoRepository';
import { TranscodingJob } from '../../src/domain/models/TranscodingJob';
import { Video } from '../../src/domain/models/Video';

// Mock implementations
const mockVideoService = {} as VideoService;
const mockFFmpegService = {
  transcodeVideo: jest.fn().mockResolvedValue('/tmp/transcoded-video.mp4')
} as unknown as FFmpegService;
const mockStorageService = {
  downloadFile: jest.fn().mockResolvedValue(undefined),
  uploadFile: jest.fn().mockResolvedValue('https://storage.example.com/transcoded/video.mp4'),
  generateTempFilePath: jest.fn().mockImplementation((prefix) => `/tmp/${prefix}-12345`)
} as unknown as StorageService;
const mockTranscodingJobRepository = {
  findPendingJobs: jest.fn().mockResolvedValue([]),
  update: jest.fn().mockImplementation((id, updates) => Promise.resolve({
    id,
    videoId: 'video-123',
    profile: '720p',
    status: updates.status || 'pending',
    assignedWorker: '',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...updates
  }))
} as unknown as TranscodingJobRepository;
const mockVideoRepository = {
  findById: jest.fn().mockResolvedValue(null),
  update: jest.fn().mockImplementation((id, updates) => Promise.resolve({
    id,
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
    updatedAt: new Date(),
    ...updates
  }))
} as unknown as VideoRepository;

describe('TranscodingWorker', () => {
  let transcodingWorker: TranscodingWorker;

  beforeEach(() => {
    transcodingWorker = new TranscodingWorker(
      mockVideoService,
      mockFFmpegService,
      mockStorageService,
      mockTranscodingJobRepository,
      mockVideoRepository,
      false // useGPU
    );
    
    // Clear mocks
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should create a transcoding worker with correct properties', () => {
      const worker = new TranscodingWorker(
        mockVideoService,
        mockFFmpegService,
        mockStorageService,
        mockTranscodingJobRepository,
        mockVideoRepository,
        true // useGPU
      );
      
      expect(worker).toBeDefined();
    });
  });

  describe('downloadSourceVideo', () => {
    it('should download source video from storage', async () => {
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

      mockStorageService.generateTempFilePath = jest.fn().mockReturnValue('/tmp/source-video-123.mp4');
      
      const result = await (transcodingWorker as any).downloadSourceVideo(video);
      
      expect(result).toBe('/tmp/source-video-123.mp4');
      expect(mockStorageService.downloadFile).toHaveBeenCalledWith(
        'originals/video-123',
        '/tmp/source-video-123.mp4'
      );
    });
  });

  describe('transcodeVideo', () => {
    it('should transcode video using FFmpeg service', async () => {
      mockStorageService.generateTempFilePath = jest.fn().mockReturnValue('/tmp/transcoded-video-123-720p');
      
      const result = await (transcodingWorker as any).transcodeVideo(
        '/tmp/input.mp4',
        '720p',
        'video-123'
      );
      
      expect(result).toBe('/tmp/transcoded-video.mp4');
      expect(mockFFmpegService.transcodeVideo).toHaveBeenCalledWith(
        '/tmp/input.mp4',
        '/tmp/transcoded-video-123-720p',
        '720p'
      );
    });
  });

  describe('uploadTranscodedVideo', () => {
    it('should upload transcoded video to storage', async () => {
      const result = await (transcodingWorker as any).uploadTranscodedVideo(
        '/tmp/transcoded.mp4',
        'video-123',
        '720p'
      );
      
      expect(result).toBe('transcoded/video-123_720p.mp4');
      expect(mockStorageService.uploadFile).toHaveBeenCalledWith(
        '/tmp/transcoded.mp4',
        'transcoded/video-123_720p.mp4'
      );
    });
  });

  describe('updateVideoWithTranscodedFile', () => {
    it('should update video with transcoded file reference', async () => {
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

      mockVideoRepository.findById = jest.fn().mockResolvedValue(video);
      
      await (transcodingWorker as any).updateVideoWithTranscodedFile(
        'video-123',
        '720p',
        'transcoded/video-123_720p.mp4'
      );
      
      expect(mockVideoRepository.update).toHaveBeenCalledWith('video-123', {
        storageRefs: {
          original: 's3://video-storage/originals/video-123',
          transcoded: {
            '720p': 'transcoded/video-123_720p.mp4'
          },
          thumbnail: ''
        },
        status: 'published',
        updatedAt: expect.any(Date)
      });
    });

    it('should not update video status for non-primary profiles', async () => {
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

      mockVideoRepository.findById = jest.fn().mockResolvedValue(video);
      
      await (transcodingWorker as any).updateVideoWithTranscodedFile(
        'video-123',
        '240p',
        'transcoded/video-123_240p.mp4'
      );
      
      expect(mockVideoRepository.update).toHaveBeenCalledWith('video-123', {
        storageRefs: {
          original: 's3://video-storage/originals/video-123',
          transcoded: {
            '240p': 'transcoded/video-123_240p.mp4'
          },
          thumbnail: ''
        },
        status: 'processing',
        updatedAt: expect.any(Date)
      });
    });
  });
});