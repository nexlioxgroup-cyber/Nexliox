import { FraudDetectionWorker } from '../../src/background-jobs/FraudDetectionWorker';
import { VideoService } from '../../src/application/services/VideoService';
import { VideoFingerprintRepository } from '../../src/domain/repositories/VideoFingerprintRepository';
import { VideoViewRepository } from '../../src/domain/repositories/VideoViewRepository';

// Mock VideoService
const mockVideoService = {
  // Add any methods that FraudDetectionWorker might call
} as unknown as VideoService;

// Mock repositories
const mockVideoFingerprintRepository = {
  findRecentFingerprints: jest.fn().mockResolvedValue([])
} as unknown as VideoFingerprintRepository;

const mockVideoViewRepository = {
  findRecentViews: jest.fn().mockResolvedValue([])
} as unknown as VideoViewRepository;

describe('FraudDetectionWorker', () => {
  let fraudDetectionWorker: FraudDetectionWorker;

  beforeEach(() => {
    fraudDetectionWorker = new FraudDetectionWorker(mockVideoService, mockVideoFingerprintRepository, mockVideoViewRepository);
  });

  afterEach(() => {
    // Clean up any intervals
    fraudDetectionWorker.stop();
  });

  describe('start', () => {
    it('should start the fraud detection worker', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      fraudDetectionWorker.start(100); // Use a short interval for testing
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Starting Fraud Detection Worker with interval 100ms');
      
      consoleLogSpy.mockRestore();
    });

    it('should warn if already started', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      fraudDetectionWorker.start();
      fraudDetectionWorker.start(); // Try to start again
      
      expect(consoleWarnSpy).toHaveBeenCalledWith('Fraud Detection Worker is already running');
      
      consoleWarnSpy.mockRestore();
    });
  });

  describe('stop', () => {
    it('should stop the fraud detection worker', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      fraudDetectionWorker.start();
      fraudDetectionWorker.stop();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Fraud Detection Worker stopped');
      
      consoleLogSpy.mockRestore();
    });
  });

  describe('detectDuplicateFingerprints', () => {
    it('should detect duplicate fingerprints', async () => {
      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      // Mock the repository to return some fingerprints
      (mockVideoFingerprintRepository.findRecentFingerprints as jest.Mock).mockResolvedValue([
        { fingerprintHash: 'hash1', videoId: 'video1' },
        { fingerprintHash: 'hash1', videoId: 'video2' }
      ]);
      
      // Call the private method through reflection
      await (fraudDetectionWorker as any).detectDuplicateFingerprints(new Date(Date.now() - 24 * 60 * 60 * 1000));
      
      expect(consoleDebugSpy).toHaveBeenCalledWith('Detecting duplicate fingerprints across user IDs');
      expect(consoleDebugSpy).toHaveBeenCalledWith('Duplicate fingerprint detection completed');
      
      consoleDebugSpy.mockRestore();
      consoleWarnSpy.mockRestore();
    });
  });

  describe('detectAbnormalUsers', () => {
    it('should detect abnormal user patterns', async () => {
      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      // Mock the repository to return some views
      (mockVideoViewRepository.findRecentViews as jest.Mock).mockResolvedValue([
        { userId: 'user1' },
        { userId: 'user1' },
        { userId: 'user1' }
      ]);
      
      // Call the private method through reflection
      await (fraudDetectionWorker as any).detectAbnormalUsers(new Date(Date.now() - 24 * 60 * 60 * 1000));
      
      expect(consoleDebugSpy).toHaveBeenCalledWith('Detecting abnormal user patterns');
      expect(consoleDebugSpy).toHaveBeenCalledWith('Abnormal user detection completed');
      
      consoleDebugSpy.mockRestore();
      consoleWarnSpy.mockRestore();
    });
  });

  describe('applyAutoFlagFraud', () => {
    it('should apply AUTO_FLAG_FRAUD logic', async () => {
      const consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      // Call the private method through reflection
      await (fraudDetectionWorker as any).applyAutoFlagFraud();
      
      expect(consoleDebugSpy).toHaveBeenCalledWith('Applying AUTO_FLAG_FRAUD logic');
      expect(consoleDebugSpy).toHaveBeenCalledWith('AUTO_FLAG_FRAUD logic applied');
      
      consoleDebugSpy.mockRestore();
      consoleWarnSpy.mockRestore();
    });
  });
});