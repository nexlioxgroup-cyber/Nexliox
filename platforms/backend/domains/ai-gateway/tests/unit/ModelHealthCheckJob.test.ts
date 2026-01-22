import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { ModelHealthCheckJob } from "../../src/background-jobs/ModelHealthCheckJob";
import { ModelHealthService } from "../../src/application/services/ModelHealthService";

describe("ModelHealthCheckJob", () => {
  let modelHealthCheckJob: ModelHealthCheckJob;
  let modelHealthService: ModelHealthService;

  beforeEach(() => {
    // Mock the ModelHealthService
    modelHealthService = {
      checkModelHealth: jest.fn(),
      getModelHealthStats: jest.fn(), // Add the missing method
    } as any;
    
    modelHealthCheckJob = new ModelHealthCheckJob(modelHealthService);
  });

  describe("constructor", () => {
    it("should create a ModelHealthCheckJob instance", () => {
      expect(modelHealthCheckJob).toBeDefined();
      expect(modelHealthCheckJob).toBeInstanceOf(ModelHealthCheckJob);
    });
  });

  describe("execute", () => {
    it("should execute the health check", async () => {
      (modelHealthService.checkModelHealth as jest.MockedFunction<typeof modelHealthService.checkModelHealth>)
        .mockResolvedValue(undefined);
      (modelHealthService.getModelHealthStats as jest.MockedFunction<typeof modelHealthService.getModelHealthStats>)
        .mockResolvedValue([]);
      
      await modelHealthCheckJob.execute();
      expect(modelHealthService.checkModelHealth).toHaveBeenCalled();
      expect(modelHealthService.getModelHealthStats).toHaveBeenCalled();
    });
  });

  describe("start", () => {
    it("should start the job with the specified interval", () => {
      // Mock setInterval
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      setIntervalSpy.mockImplementation((callback: any, interval: any) => {
        // Don't actually start the interval, just return a mock ID
        return 1 as any;
      });
      
      modelHealthCheckJob.start(1000, 0.1, 50);
      
      expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 1000);
      
      // Clean up
      setIntervalSpy.mockRestore();
    });
  });

  describe("stop", () => {
    it("should stop the job", () => {
      // Mock clearInterval
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      setIntervalSpy.mockImplementation((callback: any, interval: any) => {
        // Don't actually start the interval, just return a mock ID
        return 1 as any;
      });
      
      // First start the job
      modelHealthCheckJob.start(1000, 0.1, 50);
      
      // Then stop it
      modelHealthCheckJob.stop();
      
      expect(clearIntervalSpy).toHaveBeenCalled();
      
      // Clean up
      clearIntervalSpy.mockRestore();
      setIntervalSpy.mockRestore();
    });
  });
});