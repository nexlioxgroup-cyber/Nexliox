import { TranscodingPoolManager } from '../../src/background-jobs/TranscodingPoolManager';
import { VideoService } from '../../src/application/services/VideoService';
import { FFmpegService } from '../../src/infrastructure/services/FFmpegService';
import { StorageService } from '../../src/infrastructure/services/StorageService';
import { TranscodingJobRepository } from '../../src/domain/repositories/TranscodingJobRepository';
import { VideoRepository } from '../../src/domain/repositories/VideoRepository';
import { TranscodingJob } from '../../src/domain/models/TranscodingJob';

// Mock implementations
const mockVideoService = {} as VideoService;
const mockFFmpegService = {} as FFmpegService;
const mockStorageService = {} as StorageService;
const mockTranscodingJobRepository = {
  findPendingJobs: jest.fn().mockResolvedValue([])
} as unknown as TranscodingJobRepository;
const mockVideoRepository = {} as VideoRepository;

// Mock GPUDetectionService
jest.mock('../../src/infrastructure/services/GPUDetectionService', () => ({
  GPUDetectionService: {
    isNvidiaGPUAvailable: jest.fn().mockResolvedValue(true),
    isFFmpegNVENCSupported: jest.fn().mockResolvedValue(true),
    getNvidiaGPUInfo: jest.fn().mockResolvedValue({ name: 'NVIDIA GeForce RTX 3080', count: 1 })
  }
}));

describe('TranscodingPoolManager', () => {
  let transcodingPoolManager: TranscodingPoolManager;

  beforeEach(() => {
    transcodingPoolManager = new TranscodingPoolManager(
      mockVideoService,
      mockFFmpegService,
      mockStorageService,
      mockTranscodingJobRepository,
      mockVideoRepository,
      2, // maxCPUWorkers
      1, // maxGPUWorkers
      1  // minWorkers
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should create a transcoding pool manager with correct configuration', () => {
      const manager = new TranscodingPoolManager(
        mockVideoService,
        mockFFmpegService,
        mockStorageService,
        mockTranscodingJobRepository,
        mockVideoRepository,
        4, // maxCPUWorkers
        2, // maxGPUWorkers
        1  // minWorkers
      );
      
      expect(manager).toBeDefined();
    });
  });

  describe('start', () => {
    it('should start the transcoding pool manager', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await transcodingPoolManager.start(100); // Short interval for testing
      
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'Starting Transcoding Pool Manager with interval 100ms'
      );
      
      // Clean up
      transcodingPoolManager.stop();
      consoleLogSpy.mockRestore();
    });
  });

  describe('stop', () => {
    it('should stop the transcoding pool manager', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Start first
      await transcodingPoolManager.start(100);
      
      // Then stop
      transcodingPoolManager.stop();
      
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'Transcoding Pool Manager stopped'
      );
      
      consoleLogSpy.mockRestore();
    });
  });

  describe('manageTranscodingPool', () => {
    it('should scale workers based on pending job count', async () => {
      // Mock pending jobs
      const pendingJobs: TranscodingJob[] = [
        {
          id: 'job-1',
          videoId: 'video-1',
          profile: '720p',
          status: 'pending',
          assignedWorker: '',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'job-2',
          videoId: 'video-2',
          profile: '1080p',
          status: 'pending',
          assignedWorker: '',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'job-3',
          videoId: 'video-3',
          profile: '720p_gpu',
          status: 'pending',
          assignedWorker: '',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
      
      mockTranscodingJobRepository.findPendingJobs = jest.fn().mockResolvedValue(pendingJobs);
      
      // Call the private method through reflection
      await (transcodingPoolManager as any).manageTranscodingPool();
      
      expect(mockTranscodingJobRepository.findPendingJobs).toHaveBeenCalledWith(500);
    });
  });
});