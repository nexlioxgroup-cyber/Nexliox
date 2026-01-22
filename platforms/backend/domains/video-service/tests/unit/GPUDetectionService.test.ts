import { GPUDetectionService } from '../../src/infrastructure/services/GPUDetectionService';

// Mock the child_process module
jest.mock('child_process', () => ({
  spawn: jest.fn()
}));

describe('GPUDetectionService', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('isNvidiaGPUAvailable', () => {
    it('should return true when nvidia-smi is available and returns GPU info', async () => {
      const mockSpawn = require('child_process').spawn;
      const mockProcess = {
        stdout: { on: jest.fn((event, callback) => callback('NVIDIA GeForce RTX 3080\n')) },
        stderr: { on: jest.fn() },
        on: jest.fn((event, callback) => {
          if (event === 'close') callback(0);
        }),
      };
      
      mockSpawn.mockReturnValue(mockProcess);
      
      const result = await GPUDetectionService.isNvidiaGPUAvailable();
      expect(result).toBe(true);
    });

    it('should return false when nvidia-smi is not available', async () => {
      const mockSpawn = require('child_process').spawn;
      const mockProcess = {
        stdout: { on: jest.fn() },
        stderr: { on: jest.fn() },
        on: jest.fn((event, callback) => {
          if (event === 'error') callback(new Error('spawn nvidia-smi ENOENT'));
          if (event === 'close') callback(1);
        }),
      };
      
      mockSpawn.mockReturnValue(mockProcess);
      
      const result = await GPUDetectionService.isNvidiaGPUAvailable();
      expect(result).toBe(false);
    });
  });

  describe('getNvidiaGPUInfo', () => {
    it('should return GPU info when nvidia-smi is available', async () => {
      const mockSpawn = require('child_process').spawn;
      const mockProcess = {
        stdout: { on: jest.fn((event, callback) => callback('NVIDIA GeForce RTX 3080\nNVIDIA GeForce RTX 3090\n')) },
        stderr: { on: jest.fn() },
        on: jest.fn((event, callback) => {
          if (event === 'close') callback(0);
        }),
      };
      
      mockSpawn.mockReturnValue(mockProcess);
      
      const result = await GPUDetectionService.getNvidiaGPUInfo();
      expect(result).toEqual({
        name: 'NVIDIA GeForce RTX 3080',
        count: 2
      });
    });

    it('should return null when no GPUs are detected', async () => {
      const mockSpawn = require('child_process').spawn;
      const mockProcess = {
        stdout: { on: jest.fn((event, callback) => callback('')) },
        stderr: { on: jest.fn() },
        on: jest.fn((event, callback) => {
          if (event === 'close') callback(0);
        }),
      };
      
      mockSpawn.mockReturnValue(mockProcess);
      
      const result = await GPUDetectionService.getNvidiaGPUInfo();
      expect(result).toBeNull();
    });
  });

  describe('isFFmpegNVENCSupported', () => {
    it('should return true when FFmpeg supports NVENC', async () => {
      const mockSpawn = require('child_process').spawn;
      const mockProcess = {
        stdout: { on: jest.fn((event, callback) => callback('h264_nvenc AVCodec encoder')) },
        stderr: { on: jest.fn() },
        on: jest.fn((event, callback) => {
          if (event === 'close') callback(0);
        }),
      };
      
      mockSpawn.mockReturnValue(mockProcess);
      
      const result = await GPUDetectionService.isFFmpegNVENCSupported();
      expect(result).toBe(true);
    });

    it('should return false when FFmpeg does not support NVENC', async () => {
      const mockSpawn = require('child_process').spawn;
      const mockProcess = {
        stdout: { on: jest.fn((event, callback) => callback('')) },
        stderr: { on: jest.fn((event, callback) => callback('Unknown encoder')) },
        on: jest.fn((event, callback) => {
          if (event === 'close') callback(1);
        }),
      };
      
      mockSpawn.mockReturnValue(mockProcess);
      
      const result = await GPUDetectionService.isFFmpegNVENCSupported();
      expect(result).toBe(false);
    });
  });
});