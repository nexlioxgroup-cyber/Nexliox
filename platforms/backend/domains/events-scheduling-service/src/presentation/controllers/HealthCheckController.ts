import { HealthCheckService, HealthStatus } from '../../application/services/HealthCheckService';

export class HealthCheckController {
  constructor(private healthCheckService: HealthCheckService) {}

  async registerRoutes(fastify: any) {
    // Health check endpoint
    fastify.get('/health', async () => {
      const healthStatus: HealthStatus = await this.healthCheckService.checkHealth();
      return healthStatus;
    });

    // Detailed health check endpoint
    fastify.get('/health/detailed', async () => {
      const healthStatus: HealthStatus = await this.healthCheckService.checkHealth();
      
      // Add more detailed information
      return {
        ...healthStatus,
        uptime: process.uptime(),
        memory: {
          rss: process.memoryUsage().rss,
          heapTotal: process.memoryUsage().heapTotal,
          heapUsed: process.memoryUsage().heapUsed,
          external: process.memoryUsage().external
        },
        cpu: process.cpuUsage()
      };
    });
  }
}