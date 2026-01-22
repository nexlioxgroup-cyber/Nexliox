import fastify from "fastify";
import { initializeTelemetry } from "./telemetry";
import { getConfig } from "./config";
import { AiController } from "../presentation/controllers/AiController";
import { ModelController } from "../presentation/controllers/ModelController";
import { ComplianceController } from "../presentation/controllers/ComplianceController";
import { DsrComplianceService } from "../application/compliance/DsrComplianceService";
import { AuditLogCleanupJob } from "../background-jobs/AuditLogCleanupJob";
import { DsrExportCleanupJob } from "../background-jobs/DsrExportCleanupJob";
import { ModelDriftDetectionJob } from "../background-jobs/ModelDriftDetectionJob";
import { CostAggregationJob } from "../background-jobs/CostAggregationJob";
import { ModelHealthCheckJob } from "../background-jobs/ModelHealthCheckJob";
import { AiRequestRepositoryImpl } from "../infrastructure/repositories/AiRequestRepositoryImpl";
import { AuditLogRepositoryImpl } from "../infrastructure/repositories/AuditLogRepositoryImpl";
import { DsrExportRequestRepositoryImpl } from "../infrastructure/repositories/DsrExportRequestRepositoryImpl";
import { DsrDeletionRequestRepositoryImpl } from "../infrastructure/repositories/DsrDeletionRequestRepositoryImpl";
import { DsrAnonymizationRequestRepositoryImpl } from "../infrastructure/repositories/DsrAnonymizationRequestRepositoryImpl";
import { ModelVersionRepositoryImpl } from "../infrastructure/repositories/ModelVersionRepositoryImpl";
import { ModelCostRepositoryImpl } from "../infrastructure/repositories/ModelCostRepositoryImpl";
import { EmbeddingCacheRepositoryImpl } from "../infrastructure/repositories/EmbeddingCacheRepositoryImpl";
import { FeatureFlagService } from "../application/services/FeatureFlagService";
import { ModelService } from "../application/services/ModelService";
import { ModelHealthService } from "../application/services/ModelHealthService";
import DatabaseConnection from "../infrastructure/db/DatabaseConnection";
import CacheService from "../infrastructure/cache/CacheService";
import AsyncQueueProcessor from "../infrastructure/async/AsyncQueueProcessor";
import CircuitBreakerManager from "../infrastructure/resilience/CircuitBreakerManager";
import CompressionMiddleware from "../infrastructure/middleware/CompressionMiddleware";
import CacheMiddleware from "../infrastructure/middleware/CacheMiddleware";
import * as fs from "fs";
import * as path from "path";
import { metricsRegister } from "../infrastructure/observability/metrics";

export async function bootstrap() {
  // Initialize telemetry
  initializeTelemetry();

  // Get configuration
  const config = getConfig();

  // Create Fastify server with HTTP for local development and HTTPS for production
  const server = fastify({
    logger: {
      level: config.logLevel,
    },
  });

  // Add compression middleware
  server.addHook('onRequest', (request, reply, done) => {
    // Apply compression to all responses
    CompressionMiddleware.compress(request.raw, reply.raw, done);
  });

  // Add caching middleware for static content
  server.addHook('onRequest', (request, reply, done) => {
    // Apply caching to static content
    CacheMiddleware.cacheStaticContent(request, reply, done);
  });

  // Register routes
  server.get("/health", async () => {
    return { status: "ok", service: "ai-gateway" };
  });

  server.get("/", async () => {
    return { message: "AI Gateway Service - Nexliox Platform" };
  });

  // Add metrics endpoint for Prometheus/OpenTelemetry
  server.get("/metrics", async (request, reply) => {
    reply.header("Content-Type", metricsRegister.contentType);
    return await metricsRegister.metrics();
  });

  // Initialize repositories
  const aiRequestRepository = new AiRequestRepositoryImpl();
  const exportRequestRepository = new DsrExportRequestRepositoryImpl();
  const deletionRequestRepository = new DsrDeletionRequestRepositoryImpl();
  const anonymizationRequestRepository =
    new DsrAnonymizationRequestRepositoryImpl();
  const modelVersionRepository = new ModelVersionRepositoryImpl();
  const modelCostRepository = new ModelCostRepositoryImpl();
  const embeddingCacheRepository = new EmbeddingCacheRepositoryImpl();

  // Initialize services
  const featureFlagService = new FeatureFlagService();
  const modelService = new ModelService(featureFlagService);
  const modelHealthService = new ModelHealthService(modelVersionRepository);

  // Register AI controllers
  const aiController = new AiController(
    modelService,
    featureFlagService,
    modelCostRepository,
    modelVersionRepository,
    embeddingCacheRepository,
  );
  const modelController = new ModelController();

  await aiController.registerRoutes(server);
  await modelController.registerRoutes(server);

  // Register compliance controller
  const dsrService = new DsrComplianceService(
    aiRequestRepository,
    exportRequestRepository,
    deletionRequestRepository,
    anonymizationRequestRepository,
  );
  const complianceController = new ComplianceController(dsrService);

  await complianceController.registerRoutes(server);

  // Initialize audit log cleanup job
  const auditLogRepository = new AuditLogRepositoryImpl();
  const auditLogCleanupJob = new AuditLogCleanupJob(auditLogRepository);
  auditLogCleanupJob.start(86400000, 90); // Run every 24 hours, retain logs for 90 days

  // Initialize DSR export cleanup job
  const dsrExportCleanupJob = new DsrExportCleanupJob(exportRequestRepository);
  dsrExportCleanupJob.start(3600000); // Run every hour

  // Initialize model drift detection job
  const modelDriftDetectionJob = new ModelDriftDetectionJob(
    modelVersionRepository,
  );
  // In a real implementation, this would run on a schedule
  // For now, we'll just run it once at startup for demonstration
  modelDriftDetectionJob.execute().catch((error) => {
    console.error("Error in model drift detection job:", error);
  });

  // Initialize cost aggregation job
  const costAggregationJob = new CostAggregationJob(modelCostRepository);
  // In a real implementation, this would run on a schedule
  // For now, we'll just run it once at startup for demonstration
  costAggregationJob.execute().catch((error) => {
    console.error("Error in cost aggregation job:", error);
  });

  // Initialize model health check job
  const modelHealthCheckJob = new ModelHealthCheckJob(modelHealthService);
  // Run every 30 minutes with 10% error rate threshold and minimum 50 requests
  modelHealthCheckJob.start(1800000, 0.1, 50); // 30 minutes, 10% threshold, 50 min requests

  // Start server
  try {
    await server.listen({
      port: config.port,
      host: config.host,
    });
    console.log(
      `AI Gateway service listening on ${config.host}:${config.port}`,
    );
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }

  // Graceful shutdown
  process.on("SIGINT", async () => {
    console.log("Shutting down AI Gateway service...");
    await server.close();
    // Close shared database connection
    const dbConnection = DatabaseConnection.getInstance();
    await dbConnection.close();
    // Close Redis cache connection
    const cacheService = CacheService.getInstance();
    await cacheService.close();
    // Stop background jobs
    modelHealthCheckJob.stop();
    // Note: AsyncQueueProcessor runs continuously and will be stopped with process.exit()
    process.exit(0);
  });
}