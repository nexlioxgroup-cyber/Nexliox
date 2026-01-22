import { ModelHealthService } from "../application/services/ModelHealthService";

export class ModelHealthCheckJob {
  private intervalId: NodeJS.Timeout | null = null;
  private modelHealthService: ModelHealthService;

  constructor(modelHealthService: ModelHealthService) {
    this.modelHealthService = modelHealthService;
  }

  /**
   * Start the model health check job
   * @param intervalMs The interval in milliseconds between health checks (default: 1 hour)
   * @param errorRateThreshold The threshold above which a model should be disabled (default: 0.1 = 10%)
   * @param minRequestCount The minimum number of requests required before evaluating error rate (default: 100)
   */
  start(
    intervalMs: number = 3600000, // 1 hour
    errorRateThreshold: number = 0.1,
    minRequestCount: number = 100,
  ): void {
    if (this.intervalId) {
      console.warn("ModelHealthCheckJob is already running");
      return;
    }

    console.log(`Starting ModelHealthCheckJob with interval ${intervalMs}ms`);

    // Run immediately
    this.execute(errorRateThreshold, minRequestCount).catch((error) => {
      console.error("Error in initial ModelHealthCheckJob execution:", error);
    });

    // Schedule periodic execution
    this.intervalId = setInterval(() => {
      this.execute(errorRateThreshold, minRequestCount).catch((error) => {
        console.error("Error in ModelHealthCheckJob execution:", error);
      });
    }, intervalMs);
  }

  /**
   * Stop the model health check job
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log("ModelHealthCheckJob stopped");
    }
  }

  /**
   * Execute the model health check
   */
  async execute(
    errorRateThreshold: number = 0.1,
    minRequestCount: number = 100,
  ): Promise<void> {
    try {
      console.log("Starting model health check job...");

      // Check model health and auto-disable models with high error rates
      await this.modelHealthService.checkModelHealth(
        errorRateThreshold,
        minRequestCount,
      );

      // Log health statistics
      const stats = await this.modelHealthService.getModelHealthStats();
      console.log("Model health statistics:", JSON.stringify(stats, null, 2));

      console.log("Model health check job completed successfully");
    } catch (error) {
      console.error("Error in ModelHealthCheckJob:", error);
      throw error;
    }
  }
}
