import { ModelRefreshJob } from '../../src/background-jobs/ModelRefreshJob';
import { AiGatewayClient } from '../../src/infrastructure/ai/AiGatewayClient';

// Mock dependencies
const mockAiClient = {} as any;

describe('ModelRefreshJob', () => {
  let modelRefreshJob: ModelRefreshJob;

  beforeEach(() => {
    jest.clearAllMocks();
    modelRefreshJob = new ModelRefreshJob(mockAiClient);
  });

  describe('run', () => {
    it('should execute all steps successfully', async () => {
      // Mock all methods to resolve successfully
      (modelRefreshJob as any).checkModelDrift = jest.fn().mockResolvedValue({});
      (modelRefreshJob as any).shouldRetrainModel = jest.fn().mockReturnValue(false);
      (modelRefreshJob as any).updateDeployedModels = jest.fn().mockResolvedValue(undefined);
      (modelRefreshJob as any).validateModelPerformance = jest.fn().mockResolvedValue(undefined);

      await expect(modelRefreshJob.run()).resolves.not.toThrow();

      // Verify methods were called
      expect((modelRefreshJob as any).checkModelDrift).toHaveBeenCalled();
      expect((modelRefreshJob as any).updateDeployedModels).toHaveBeenCalled();
      expect((modelRefreshJob as any).validateModelPerformance).toHaveBeenCalled();
    });

    it('should trigger retraining when needed', async () => {
      // Mock methods
      (modelRefreshJob as any).checkModelDrift = jest.fn().mockResolvedValue({});
      (modelRefreshJob as any).shouldRetrainModel = jest.fn().mockReturnValue(true);
      (modelRefreshJob as any).triggerModelRetraining = jest.fn().mockResolvedValue(undefined);
      (modelRefreshJob as any).updateDeployedModels = jest.fn().mockResolvedValue(undefined);
      (modelRefreshJob as any).validateModelPerformance = jest.fn().mockResolvedValue(undefined);

      await expect(modelRefreshJob.run()).resolves.not.toThrow();

      // Verify retraining was triggered
      expect((modelRefreshJob as any).triggerModelRetraining).toHaveBeenCalled();
    });

    it('should handle errors gracefully', async () => {
      // Mock a method to throw an error
      (modelRefreshJob as any).checkModelDrift = jest.fn().mockRejectedValue(new Error('Model check error'));

      await expect(modelRefreshJob.run()).rejects.toThrow('Model check error');
    });
  });

  describe('checkModelDrift', () => {
    it('should return drift metrics', async () => {
      const result = await (modelRefreshJob as any).checkModelDrift();

      expect(result).toHaveProperty('ctrDrift');
      expect(result).toHaveProperty('engagementDrift');
      expect(result).toHaveProperty('diversityDrift');
      expect(result).toHaveProperty('timestamp');
    });
  });

  describe('shouldRetrainModel', () => {
    it('should return true when drift exceeds threshold', () => {
      const driftMetrics = {
        ctrDrift: 0.15, // Above threshold
        engagementDrift: 0.05,
        diversityDrift: 0.03
      };

      const result = (modelRefreshJob as any).shouldRetrainModel(driftMetrics);

      expect(result).toBe(true);
    });

    it('should return false when drift is below threshold', () => {
      const driftMetrics = {
        ctrDrift: 0.05, // Below threshold
        engagementDrift: 0.03,
        diversityDrift: 0.02
      };

      const result = (modelRefreshJob as any).shouldRetrainModel(driftMetrics);

      expect(result).toBe(false);
    });
  });

  describe('triggerModelRetraining', () => {
    it('should trigger model retraining successfully', async () => {
      // This method uses setTimeout, so we'll advance timers
      jest.useFakeTimers();

      const promise = (modelRefreshJob as any).triggerModelRetraining();
      
      // Advance timers by 2 seconds
      jest.advanceTimersByTime(2000);
      
      await expect(promise).resolves.not.toThrow();

      jest.useRealTimers();
    });
  });

  describe('updateDeployedModels', () => {
    it('should update deployed models successfully', async () => {
      // This method uses setTimeout, so we'll advance timers
      jest.useFakeTimers();

      const promise = (modelRefreshJob as any).updateDeployedModels();
      
      // Advance timers by 1 second
      jest.advanceTimersByTime(1000);
      
      await expect(promise).resolves.not.toThrow();

      jest.useRealTimers();
    });
  });

  describe('validateModelPerformance', () => {
    it('should validate model performance successfully', async () => {
      // This method uses setTimeout, so we'll advance timers
      jest.useFakeTimers();

      const promise = (modelRefreshJob as any).validateModelPerformance();
      
      // Advance timers by 500ms
      jest.advanceTimersByTime(500);
      
      await expect(promise).resolves.not.toThrow();

      jest.useRealTimers();
    });
  });
});