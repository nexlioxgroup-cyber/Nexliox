import { TranscodingPoolManager } from '../src/background-jobs/TranscodingPoolManager';
import { VideoService } from '../src/application/services/VideoService';
import { FFmpegService } from '../src/infrastructure/services/FFmpegService';
import { StorageService } from '../src/infrastructure/services/StorageService';
import { TranscodingJobRepository } from '../src/domain/repositories/TranscodingJobRepository';
import { VideoRepository } from '../src/domain/repositories/VideoRepository';
import { GPUDetectionService } from '../src/infrastructure/services/GPUDetectionService';
import { TranscodingJob } from '../src/domain/models/TranscodingJob';

// Mock implementations
const mockVideoService = {} as VideoService;
const mockFFmpegService = {} as FFmpegService;
const mockStorageService = {} as StorageService;
const mockTranscodingJobRepository = {
  findPendingJobs: jest.fn()
} as unknown as TranscodingJobRepository;
const mockVideoRepository = {} as VideoRepository;

jest.mock('../src/infrastructure/services/GPUDetectionService');

describe('TranscodingPoolManager', () => {
  let transcodingPoolManager: TranscodingPoolManager;

  beforeEach(() => {
    transcodingPoolManager = new TranscodingPoolManager(
      mockVideoService,
      mockFFmpegService,
      mockStorageService,
      mockTranscodingJobRepository,
      mockVideoRepository,
      4, // maxCPUWorkers
      2, // maxGPUWorkers
      1  // minWorkers
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
    if (transcodingPoolManager['managementInterval']) {
      transcodingPoolManager.stop();
    }
  });

  describe('checkGPUAvailability', () => {
    it('should detect GPU availability and store GPU information', async () => {
      // Setup
      (GPUDetectionService.isNvidiaGPUAvailable as jest.Mock).mockResolvedValue(true);
      (GPUDetectionService.isFFmpegNVENCSupported as jest.Mock).mockResolvedValue(true);
      (GPUDetectionService.getNvidiaGPUInfo as jest.Mock).mockResolvedValue({
        name: 'NVIDIA GeForce RTX 3080',
        count: 2,
        memory: 10240,
        utilization: 25
      });

      // Execute
      await (transcodingPoolManager as any).checkGPUAvailability();

      // Assert
      expect(transcodingPoolManager['gpuAvailable']).toBe(true);
      expect(transcodingPoolManager['gpuInfo']).toEqual({
        name: 'NVIDIA GeForce RTX 3080',
        count: 2,
        memory: 10240,
        utilization: 25
      });
    });

    it('should handle GPU unavailability', async () => {
      // Setup
      (GPUDetectionService.isNvidiaGPUAvailable as jest.Mock).mockResolvedValue(false);

      // Execute
      await (transcodingPoolManager as any).checkGPUAvailability();

      // Assert
      expect(transcodingPoolManager['gpuAvailable']).toBe(false);
      expect(transcodingPoolManager['gpuInfo']).toBeNull();
    });
  });

  describe('manageTranscodingPool', () => {
    it('should scale CPU workers based on queue depth', async () => {
      // Setup
      transcodingPoolManager['gpuAvailable'] = false;
      const mockJobs: TranscodingJob[] = Array(50).fill(null).map((_, i) => ({
        id: `job-${i}`,
        videoId: `video-${i}`,
        profile: '720p',
        status: 'pending',
        assignedWorker: '',
        createdAt: new Date(),
        updatedAt: new Date()
      }));

      (mockTranscodingJobRepository.findPendingJobs as jest.Mock).mockResolvedValue(mockJobs);

      // Spy on worker management methods
      const startCPUWorkerSpy = jest.spyOn(transcodingPoolManager as any, 'startCPUWorker');
      const stopCPUWorkerSpy = jest.spyOn(transcodingPoolManager as any, 'stopCPUWorker');

      // Execute
      await (transcodingPoolManager as any).manageTranscodingPool();

      // Assert
      expect(startCPUWorkerSpy).toHaveBeenCalled();
      expect(stopCPUWorkerSpy).not.toHaveBeenCalled();
    });

    it('should scale GPU workers when GPU is available and there are GPU jobs', async () => {
      // Setup
      transcodingPoolManager['gpuAvailable'] = true;
      transcodingPoolManager['gpuInfo'] = {
        name: 'NVIDIA GeForce RTX 3080',
        count: 2,
        memory: 10240,
        utilization: 25
      };

      const mockJobs: TranscodingJob[] = [
        {
          id: 'job-1',
          videoId: 'video-1',
          profile: '720p_gpu',
          status: 'pending',
          assignedWorker: '',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'job-2',
          videoId: 'video-2',
          profile: '1080p_gpu',
          status: 'pending',
          assignedWorker: '',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      (mockTranscodingJobRepository.findPendingJobs as jest.Mock).mockResolvedValue(mockJobs);

      // Spy on worker management methods
      const startGPUWorkerSpy = jest.spyOn(transcodingPoolManager as any, 'startGPUWorker');
      const stopGPUWorkerSpy = jest.spyOn(transcodingPoolManager as any, 'stopGPUWorker');

      // Execute
      await (transcodingPoolManager as any).manageTranscodingPool();

      // Assert
      expect(startGPUWorkerSpy).toHaveBeenCalled();
      expect(stopGPUWorkerSpy).not.toHaveBeenCalled();
    });
  });

  describe('startGPUWorker', () => {
    it('should assign GPU IDs to workers in multi-GPU systems', () => {
      // Setup
      transcodingPoolManager['gpuInfo'] = {
        name: 'NVIDIA GeForce RTX 3080',
        count: 2,
        memory: 10240,
        utilization: 25
      };

      // Mock the TranscodingWorker constructor
      const mockWorker = {
        start: jest.fn()
      };
      const originalWorkerConstructor = (global as any).TranscodingWorker;
      (global as any).TranscodingWorker = jest.fn(() => mockWorker);

      // Execute
      (transcodingPoolManager as any).startGPUWorker();

      // Assert
      expect(global.TranscodingWorker).toHaveBeenCalledWith(
        mockVideoService,
        mockFFmpegService,
        mockStorageService,
        mockTranscodingJobRepository,
        mockVideoRepository,
        true,
        0 // GPU ID
      );

      // Cleanup
      (global as any).TranscodingWorker = originalWorkerConstructor;
    });
  });
});