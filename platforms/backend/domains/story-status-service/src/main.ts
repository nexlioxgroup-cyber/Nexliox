import fastify, { FastifyInstance, FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import fastifyJwt from '@fastify/jwt';
import { fastifyRateLimit } from '@fastify/rate-limit';
import { StoryController } from './presentation/controllers/StoryController';
import { DraftController } from './presentation/controllers/DraftController';
import { TemplateController } from './presentation/controllers/TemplateController';
import { AssetController } from './presentation/controllers/AssetController';
import { LicenseCheckerJob } from './background-jobs/LicenseCheckerJob';
import { RendererJob } from './background-jobs/RendererJob';

// Import services
import { StoryServiceImpl } from './application/services/StoryServiceImpl';
import { DraftServiceImpl } from './application/services/DraftServiceImpl';
import { CreatorServiceImpl } from './application/services/CreatorServiceImpl';
import { TemplateServiceImpl } from './application/services/TemplateServiceImpl';
import { AssetServiceImpl } from './application/services/AssetServiceImpl';
import { AssetJobServiceImpl } from './application/services/AssetJobServiceImpl';

// Import clients
import { SocialGraphClient } from './infrastructure/clients/SocialGraphClient';
import { UserNotificationClient } from './infrastructure/clients/UserNotificationClient';
import { VideoServiceClient } from './infrastructure/clients/VideoServiceClient';

// Import repositories
import { StoryRepositoryImpl } from './infrastructure/repositories/StoryRepositoryImpl';
import { StoryViewRepositoryImpl } from './infrastructure/repositories/StoryViewRepositoryImpl';
import { HighlightRepositoryImpl } from './infrastructure/repositories/HighlightRepositoryImpl';
import { DraftRepositoryImpl } from './infrastructure/repositories/DraftRepositoryImpl';
import { TemplateRepositoryImpl } from './infrastructure/repositories/TemplateRepositoryImpl';
import { AssetRepositoryImpl } from './infrastructure/repositories/AssetRepositoryImpl';
import { AssetJobRepositoryImpl } from './infrastructure/repositories/AssetJobRepositoryImpl';
import { StoryInteractionRepositoryImpl } from './infrastructure/repositories/StoryInteractionRepositoryImpl';

// Import database connection
import { dbPool, closeDatabaseConnection } from './infrastructure/database/connection';

// Import background jobs
import { ExpirySweeperJob } from './background-jobs/ExpirySweeperJob';
import { HighlightsSnapshotterJob } from './background-jobs/HighlightsSnapshotterJob';
import { InteractionAggregatorJob } from './background-jobs/InteractionAggregatorJob';
import { ViewOnceCleanerJob } from './background-jobs/ViewOnceCleanerJob';

// Import security
import { AuditLoggingService } from './infrastructure/security/AuditLoggingService';
import { RBACService } from './infrastructure/security/RBACService';
import { screenshotPreventionPlugin } from './infrastructure/security/ScreenshotPreventionMiddleware';

// Import observability
import { metricsRegister } from './infrastructure/observability/metrics';
import logger from './infrastructure/observability/logging';
import './infrastructure/observability/tracing';

// Import error handler
import { handleErrorResponse } from './infrastructure/utils/errorHandler';

const PORT = process.env.NEXLIOX_STORY_PORT ? parseInt(process.env.NEXLIOX_STORY_PORT) : 3000;
const HOST = process.env.NEXLIOX_STORY_HOST || '0.0.0.0';

// Create Fastify app with custom logger
const app: FastifyInstance = fastify({ 
  logger: {
    level: process.env.LOG_LEVEL || 'info'
  }
});

// Register plugins
app.register(cors, {
  origin: process.env.NEXLIOX_STORY_CORS_ORIGIN || '*'
});

app.register(helmet);

// Register JWT plugin
app.register(fastifyJwt, {
  secret: process.env.NEXLIOX_STORY_JWT_SECRET || 'nexliox-story-secret'
});

// Register rate limiting
app.register(fastifyRateLimit, {
  max: 1000,
  timeWindow: '1 minute',
  cache: 5000,
  allowList: ['127.0.0.1'], // Allowlist for health checks
  skipOnError: true
});

// Register screenshot prevention plugin
app.register(screenshotPreventionPlugin);

// Add authentication decorator
app.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.status(401).send({ error: 'Unauthorized' });
  }
});

// Create repositories with proper database connection
const storyRepository = new StoryRepositoryImpl(dbPool);
const storyViewRepository = new StoryViewRepositoryImpl(dbPool);
const highlightRepository = new HighlightRepositoryImpl(dbPool);
const draftRepository = new DraftRepositoryImpl(dbPool);
const templateRepository = new TemplateRepositoryImpl(dbPool);
const assetRepository = new AssetRepositoryImpl(dbPool);
const assetJobRepository = new AssetJobRepositoryImpl(dbPool);
const storyInteractionRepository = new StoryInteractionRepositoryImpl(dbPool);

// Create security services
const rbacService = new RBACService();
// Note: In a real implementation, we would initialize the base audit service with a repository

// Create clients
const socialGraphClient = new SocialGraphClient({
  baseUrl: `http://${process.env.NEXLIOX_SOCIAL_GRAPH_SERVICE_HOST || 'localhost'}:${process.env.NEXLIOX_SOCIAL_GRAPH_SERVICE_PORT || 3003}`
});

const notificationClient = new UserNotificationClient({
  baseUrl: `http://${process.env.NEXLIOX_NOTIFICATION_SERVICE_HOST || 'localhost'}:${process.env.NEXLIOX_NOTIFICATION_SERVICE_PORT || 3004}`
});

const videoServiceClient = new VideoServiceClient({
  baseUrl: `http://${process.env.NEXLIOX_VIDEO_SERVICE_HOST || 'localhost'}:${process.env.NEXLIOX_VIDEO_SERVICE_PORT || 3005}`
});

// Create services
const creatorService = new CreatorServiceImpl();
const storyService = new StoryServiceImpl(storyRepository, storyViewRepository, highlightRepository, creatorService, socialGraphClient, notificationClient, videoServiceClient);
const draftService = new DraftServiceImpl(draftRepository);
const templateService = new TemplateServiceImpl(templateRepository);
const assetService = new AssetServiceImpl(assetRepository);
const assetJobService = new AssetJobServiceImpl(assetJobRepository);

// Create controllers
const storyController = new StoryController(storyService);
const draftController = new DraftController(draftService, assetJobService);
const templateController = new TemplateController(templateService);
const assetController = new AssetController(assetService, assetJobService);

// Register routes
storyController.registerRoutes(app);
draftController.registerRoutes(app);
templateController.registerRoutes(app);
assetController.registerRoutes(app);

// Health check endpoint with metrics
app.get('/health', async (request: FastifyRequest, reply: FastifyReply) => {
  return { status: 'ok', service: 'story-status' };
});

app.get('/metrics', async (request: FastifyRequest, reply: FastifyReply) => {
  reply.header('Content-Type', metricsRegister.contentType);
  return await metricsRegister.metrics();
});

// Global error handler
app.setErrorHandler((error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
  handleErrorResponse(error, request, reply);
});

// Create and start background jobs
const expirySweeperJob = new ExpirySweeperJob(storyService, draftService);
const highlightsSnapshotterJob = new HighlightsSnapshotterJob(storyService, highlightRepository);
const interactionAggregatorJob = new InteractionAggregatorJob(storyInteractionRepository);
const licenseCheckerJob = new LicenseCheckerJob(assetJobService, assetService);
const rendererJob = new RendererJob(assetJobService, assetService);
const viewOnceCleanerJob = new ViewOnceCleanerJob(storyService);

// Start background jobs
expirySweeperJob.start();
highlightsSnapshotterJob.start();
interactionAggregatorJob.start();
licenseCheckerJob.start();
rendererJob.start();
viewOnceCleanerJob.start();

// Start server
const start = async () => {
  try {
    await app.listen({ port: PORT, host: HOST });
    logger.info(`Story & Status Service listening on ${HOST}:${PORT}`);
  } catch (err) {
    logger.error('Failed to start server', { error: err });
    process.exit(1);
  }
};

start();

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Shutting down gracefully...');
  
  // Stop background jobs
  expirySweeperJob.stop();
  highlightsSnapshotterJob.stop();
  interactionAggregatorJob.stop();
  licenseCheckerJob.stop();
  rendererJob.stop();
  viewOnceCleanerJob.stop();
  
  // Close database connection
  await closeDatabaseConnection();
  
  // Close server
  await app.close();
  logger.info('Server closed');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Shutting down gracefully...');
  
  // Stop background jobs
  expirySweeperJob.stop();
  highlightsSnapshotterJob.stop();
  interactionAggregatorJob.stop();
  licenseCheckerJob.stop();
  rendererJob.stop();
  viewOnceCleanerJob.stop();
  
  // Close database connection
  await closeDatabaseConnection();
  
  // Close server
  await app.close();
  logger.info('Server closed');
  process.exit(0);
});