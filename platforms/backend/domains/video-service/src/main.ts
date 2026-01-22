import fastify, { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { Pool } from 'pg';
import { ClickHouse } from 'clickhouse';

// Import services and controllers
import { PostgresVideoRepository } from './infrastructure/repositories/PostgresVideoRepository';
import { PostgresTranscodingJobRepository } from './infrastructure/repositories/PostgresTranscodingJobRepository';
import { PostgresVideoViewRepository } from './infrastructure/repositories/PostgresVideoViewRepository';
import { PostgresVideoFingerprintRepository } from './infrastructure/repositories/PostgresVideoFingerprintRepository';
import { PostgresCopyrightMatchRepository } from './infrastructure/repositories/PostgresCopyrightMatchRepository';
import { PostgresCopyrightPolicyRepository } from './infrastructure/repositories/PostgresCopyrightPolicyRepository';
import { PostgresGeoRestrictionRepository } from './infrastructure/repositories/PostgresGeoRestrictionRepository';
import { PostgresCopyrightDisputeRepository } from './infrastructure/repositories/PostgresCopyrightDisputeRepository';
import { PostgresScheduledVideoRepository } from './infrastructure/repositories/PostgresScheduledVideoRepository';
import { PostgresCollaborativeVideoRepository } from './infrastructure/repositories/PostgresCollaborativeVideoRepository';
import { PostgresSuperChatRepository } from './infrastructure/repositories/PostgresSuperChatRepository';
import { PostgresTipRepository } from './infrastructure/repositories/PostgresTipRepository';
import { PostgresAuditLogRepository } from './infrastructure/repositories/PostgresAuditLogRepository';
import { AlertingService } from './infrastructure/alerting/AlertingService';
import { VideoServiceImpl } from './application/services/VideoServiceImpl';
import { GeoRestrictionServiceImpl } from './application/services/GeoRestrictionService';
import { VideoController } from './presentation/controllers/VideoController';
import { UploadController } from './presentation/controllers/UploadController';
import { ViewController } from './presentation/controllers/ViewController';
import { CopyrightController } from './presentation/controllers/CopyrightController';
import { ScheduledVideoController } from './presentation/controllers/ScheduledVideoController';
import { CollaborativeVideoController } from './presentation/controllers/CollaborativeVideoController';
import { SuperChatController } from './presentation/controllers/SuperChatController';
import { DRMController } from './presentation/controllers/DRMController';
import { GeoRestrictionController } from './presentation/controllers/GeoRestrictionController';
import { DataRetentionController } from './presentation/controllers/DataRetentionController';
import { TUSServer } from './infrastructure/services/TUSServer';
import { FFmpegService } from './infrastructure/services/FFmpegService';
import { StorageService } from './infrastructure/services/StorageService';
import { TranscodingPoolManager } from './background-jobs/TranscodingPoolManager';
import { ThumbnailGenerator } from './background-jobs/ThumbnailGenerator';
import { CaptioningWorker } from './background-jobs/CaptioningWorker';
import { FraudDetectionWorker } from './background-jobs/FraudDetectionWorker';
import { DRMEnforcer } from './background-jobs/DRMEnforcer';
import { GeoRestrictionEnforcer } from './background-jobs/GeoRestrictionEnforcer';
import { AIGatewayClient } from './infrastructure/services/AIGatewayClient';
import { DRMService } from './infrastructure/services/DRMService';
import { AIContentAnalyzer } from './background-jobs/AIContentAnalyzer';
import { metricsRegister } from './infrastructure/observability/metrics';
import { ViewAggregator } from './background-jobs/ViewAggregator';
import { ScheduledVideoExecutor } from './background-jobs/ScheduledVideoExecutor';
import { DisputeResolutionWorker } from './background-jobs/DisputeResolutionWorker';
import { VideoExpiryJob } from './background-jobs/VideoExpiryJob';
import { ResponseMetadataMiddleware } from './presentation/middleware/ResponseMetadataMiddleware';
import { ErrorHandlingMiddleware } from './presentation/middleware/ErrorHandlingMiddleware';

// Import tracing
import { initializeTracing } from './infrastructure/observability/otel';

// Load environment variables
import * as dotenv from 'dotenv';
dotenv.config();

// Environment configuration
const config = {
  // Server
  PORT: process.env.PORT || '3003',
  HOST: process.env.HOST || '0.0.0.0',
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // Database
  DATABASE_URL: process.env.DATABASE_URL || '',
  DATABASE_POOL_SIZE: parseInt(process.env.DATABASE_POOL_SIZE || '10'),
  DATABASE_SSL: process.env.DATABASE_SSL === 'true',
  
  // Data Retention Database
  DATA_RETENTION_DATABASE_URL: process.env.DATA_RETENTION_DATABASE_URL || process.env.DATABASE_URL || '',
  DATA_RETENTION_DATABASE_POOL_SIZE: parseInt(process.env.DATA_RETENTION_DATABASE_POOL_SIZE || '5'),
  DATA_RETENTION_DATABASE_SSL: process.env.DATA_RETENTION_DATABASE_SSL === 'true',
  
  // Authentication
  JWT_SECRET: process.env.JWT_SECRET || '',
  
  // Video Signing
  VIDEO_SIGNING_SECRET: process.env.VIDEO_SIGNING_SECRET || 'nexliox-video-default-secret',
  VIDEO_MANIFEST_TTL_SECONDS: process.env.VIDEO_MANIFEST_TTL_SECONDS || '3600',
  
  // CORS
  CORS_ORIGINS: process.env.CORS_ORIGINS || 'http://localhost:3000,https://nexliox.com',
  
  // TUS
  TUS_STORAGE_PATH: process.env.TUS_STORAGE_PATH || './tus-storage',
  TUS_PATH: process.env.TUS_PATH || '/tus',
  TUS_MAX_SIZE: parseInt(process.env.TUS_MAX_SIZE || '10737418240'), // 10GB default
  TUS_EXPIRE_HOURS: parseInt(process.env.TUS_EXPIRE_HOURS || '24'),
  
  // Storage
  STORAGE_ENDPOINT: process.env.STORAGE_ENDPOINT || 'localhost',
  STORAGE_PORT: parseInt(process.env.STORAGE_PORT || '9000'),
  STORAGE_USE_SSL: process.env.STORAGE_USE_SSL === 'true',
  STORAGE_ACCESS_KEY: process.env.STORAGE_ACCESS_KEY || 'minioadmin',
  STORAGE_SECRET_KEY: process.env.STORAGE_SECRET_KEY || 'minioadmin',
  STORAGE_BUCKET_NAME: process.env.STORAGE_BUCKET_NAME || 'videos',
  
  // Transcoding
  MAX_CPU_WORKERS: parseInt(process.env.MAX_CPU_WORKERS || '4'),
  MAX_GPU_WORKERS: parseInt(process.env.MAX_GPU_WORKERS || '2'),
  MIN_WORKERS: parseInt(process.env.MIN_WORKERS || '1'),
  
  // AI Gateway
  AI_GATEWAY_URL: process.env.AI_GATEWAY_URL || 'https://ai.nexliox.com',
  AI_GATEWAY_API_KEY: process.env.AI_GATEWAY_API_KEY || 'your-ai-gateway-api-key',
};

// Import logger
import { Logger } from './infrastructure/logging/Logger';

// Create database connection pool
const dbPool = new Pool({
  connectionString: config.DATABASE_URL,
  max: config.DATABASE_POOL_SIZE,
  ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
});

// Create data retention database connection pool
const dataRetentionDbPool = new Pool({
  connectionString: config.DATA_RETENTION_DATABASE_URL,
  max: config.DATA_RETENTION_DATABASE_POOL_SIZE,
  ssl: config.DATA_RETENTION_DATABASE_SSL ? { rejectUnauthorized: false } : false,
});

// Worker instances
let transcodingPoolManager: TranscodingPoolManager | null = null;
let thumbnailGenerator: ThumbnailGenerator | null = null;
let captioningWorker: CaptioningWorker | null = null;
let fraudDetectionWorker: FraudDetectionWorker | null = null;
let drmEnforcer: DRMEnforcer | null = null;
let geoRestrictionEnforcer: GeoRestrictionEnforcer | null = null;
let aiContentAnalyzer: AIContentAnalyzer | null = null;
let dataRetentionEnforcementJob: any = null;
let viewAggregator: ViewAggregator | null = null;
let scheduledVideoExecutor: ScheduledVideoExecutor | null = null;

// Create Fastify instance
const server: FastifyInstance = fastify({
  logger: true,
  trustProxy: true,
});

// Create TUS server
const tusServer = new TUSServer({
  path: config.TUS_PATH,
  maxSize: config.TUS_MAX_SIZE,
  expireHours: config.TUS_EXPIRE_HOURS,
  storagePath: config.TUS_STORAGE_PATH,
});

// Create storage service
const storageService = new StorageService({
  endPoint: config.STORAGE_ENDPOINT,
  port: config.STORAGE_PORT,
  useSSL: config.STORAGE_USE_SSL,
  accessKey: config.STORAGE_ACCESS_KEY,
  secretKey: config.STORAGE_SECRET_KEY,
  bucketName: config.STORAGE_BUCKET_NAME,
});

// Create FFmpeg service
const ffmpegService = new FFmpegService();

// Register plugins
async function registerPlugins() {
  // CORS
  await server.register(require('@fastify/cors'), {
    origin: config.CORS_ORIGINS.split(','),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Upload-Length', 'Upload-Offset', 'Tus-Resumable', 'Upload-Metadata'],
  });

  // Security headers
  await server.register(require('@fastify/helmet'), {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'validator.swagger.io'],
        scriptSrc: ["'self'", "https: 'unsafe-inline'"],
      },
    },
  });

  // JWT authentication
  await server.register(require('@fastify/jwt'), {
    secret: config.JWT_SECRET,
    sign: {
      expiresIn: '1h',
    },
  });

  // Rate limiting
  await server.register(require('@fastify/rate-limit'), {
    max: 100,
    timeWindow: '1 minute',
  });

  // TUS route handler
  server.all(config.TUS_PATH, (req, res) => {
    // Add TUS headers
    res.header('Tus-Resumable', '1.0.0');
    res.header('Tus-Version', '1.0.0');
    
    // Handle TUS requests
    tusServer.handle(req, res);
  });

  // TUS route handler with wildcard path
  server.all(`${config.TUS_PATH}/*`, (req, res) => {
    // Add TUS headers
    res.header('Tus-Resumable', '1.0.0');
    res.header('Tus-Version', '1.0.0');
    
    // Handle TUS requests
    tusServer.handle(req, res);
  });
  
  // Register response metadata middleware
  ResponseMetadataMiddleware.register(server);
  
  // Register error handling middleware
  ErrorHandlingMiddleware.register(server);
}

// Register routes
async function registerRoutes() {
  // Health check route
  server.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // Metrics endpoint
  server.get('/metrics', async (request, reply) => {
    try {
      const metrics = await metricsRegister.metrics();
      reply
        .header('Content-Type', metricsRegister.contentType)
        .send(metrics);
    } catch (error) {
      console.error('Error generating metrics', error);
      reply.status(500).send({ error: 'Failed to generate metrics' });
    }
  });

  // Initialize repositories
  const videoRepository = new PostgresVideoRepository(dbPool);
  const transcodingJobRepository = new PostgresTranscodingJobRepository(dbPool);
  const videoViewRepository = new PostgresVideoViewRepository(dbPool);
  const videoFingerprintRepository = new PostgresVideoFingerprintRepository(dbPool);
  const copyrightMatchRepository = new PostgresCopyrightMatchRepository(dbPool);
  const copyrightPolicyRepository = new PostgresCopyrightPolicyRepository(dbPool);
  const geoRestrictionRepository = new PostgresGeoRestrictionRepository(dbPool);
  const copyrightDisputeRepository = new PostgresCopyrightDisputeRepository(dbPool);
  const scheduledVideoRepository = new PostgresScheduledVideoRepository(dbPool);
  const collaborativeVideoRepository = new PostgresCollaborativeVideoRepository(dbPool);
  const superChatRepository = new PostgresSuperChatRepository(dbPool);
  const tipRepository = new PostgresTipRepository(dbPool);
  const auditLogRepository = new PostgresAuditLogRepository(dbPool);

  // Initialize services
  const videoService = new VideoServiceImpl(
    videoRepository,
    transcodingJobRepository,
    videoViewRepository,
    videoFingerprintRepository,
    copyrightMatchRepository,
    copyrightPolicyRepository,
    scheduledVideoRepository,
    collaborativeVideoRepository,
    superChatRepository,
    tipRepository
  );
  
  // Initialize alerting service
  const alertingService = new AlertingService();
  videoService.setAlertingService(alertingService);
  
  // Initialize geo-restriction service
  const geoRestrictionService = new GeoRestrictionServiceImpl(geoRestrictionRepository);
  videoService.setGeoRestrictionService(geoRestrictionService);
  
  // Initialize copyright dispute repository
  videoService.setCopyrightDisputeRepository(copyrightDisputeRepository);

  // Set TUS server for VideoService
  videoService.setTUSServer(tusServer);

  // Initialize rate limit service if Redis is configured
  if (process.env.NEXLIOX_REDIS_URL) {
    const { RedisRateLimitService } = await import('./infrastructure/services/RedisRateLimitService');
    const rateLimitService = new RedisRateLimitService(process.env.NEXLIOX_REDIS_URL);
    videoService.setRateLimitService(rateLimitService);
    
    // Initialize cache service
    const { RedisCacheService } = await import('./infrastructure/services/RedisCacheService');
    const cacheService = new RedisCacheService(process.env.NEXLIOX_REDIS_URL);
    videoService.setCacheService(cacheService);
  }
  
  // Initialize AI Gateway client
  const aiGatewayClient = new AIGatewayClient(config.AI_GATEWAY_URL, config.AI_GATEWAY_API_KEY);
  videoService.setAIGatewayClient(aiGatewayClient);
  
  // Initialize and start transcoding pool manager
  transcodingPoolManager = new TranscodingPoolManager(
    videoService,
    ffmpegService,
    storageService,
    transcodingJobRepository,
    videoRepository,
    config.MAX_CPU_WORKERS,
    config.MAX_GPU_WORKERS,
    config.MIN_WORKERS
  );
  await transcodingPoolManager.start();

  // Initialize and start thumbnail generator
  thumbnailGenerator = new ThumbnailGenerator(
    videoService,
    ffmpegService,
    storageService,
    videoRepository
  );
  thumbnailGenerator.start();

  // Initialize and start captioning worker
  captioningWorker = new CaptioningWorker(videoService, videoRepository);
  captioningWorker.start();

  // Initialize and start fraud detection worker
  fraudDetectionWorker = new FraudDetectionWorker(
    videoService,
    videoFingerprintRepository,
    videoViewRepository
  );
  fraudDetectionWorker.start();

  // Initialize DRM service and enforcer
  const drmService = new DRMService({
    provider: 'widevine',
    licenseServerUrl: process.env.DRM_LICENSE_SERVER_URL || 'https://drm.nexliox.com/license',
    encryptionKey: process.env.DRM_ENCRYPTION_KEY || 'default-encryption-key',
    keyId: process.env.DRM_KEY_ID || 'default-key-id'
  });
  videoService.setDRMService(drmService);

  drmEnforcer = new DRMEnforcer(videoService, videoRepository, drmService);
  drmEnforcer.start();

  // Initialize and start geo-restriction enforcer
  geoRestrictionEnforcer = new GeoRestrictionEnforcer(
    videoService,
    videoRepository,
    geoRestrictionService,
    geoRestrictionRepository
  );
  geoRestrictionEnforcer.start();

  // Initialize and start AI content analyzer
  aiContentAnalyzer = new AIContentAnalyzer(videoService, videoRepository);
  aiContentAnalyzer.start();

  // Initialize data retention service
  const { PostgreSQLDataRetentionPolicyRepository } = await import('./infrastructure/data-retention/PostgreSQLDataRetentionPolicyRepository');
  const { DataRetentionService, DataRetentionEnforcementJob } = await import('./infrastructure/data-retention/DataRetentionService');
  const { VideoDataRetentionAdapter } = await import('./infrastructure/data-retention/VideoDataRetentionAdapter');

  const dataRetentionPolicyRepository = new PostgreSQLDataRetentionPolicyRepository(dataRetentionDbPool);
  const dataRetentionService = new DataRetentionService(dataRetentionPolicyRepository);
  
  const videoDataRetentionAdapter = new VideoDataRetentionAdapter(
    videoRepository,
    videoViewRepository,
    transcodingJobRepository,
    videoFingerprintRepository,
    copyrightMatchRepository,
    copyrightDisputeRepository,
    geoRestrictionRepository
  );
  
  dataRetentionService.registerServiceAdapter('video-service', videoDataRetentionAdapter);
  
  // Initialize data retention enforcement job
  dataRetentionEnforcementJob = new DataRetentionEnforcementJob(dataRetentionService);
  
  // Start the enforcement job (runs every 24 hours)
  dataRetentionEnforcementJob.start(86400000);

  // Create default data retention policies
  async function createDefaultPolicies() {
    try {
      // Video views retention (90 days, delete)
      await dataRetentionService.createPolicy('video-service', 'video_views', 90, 'delete');
      
      // Transcoding jobs retention (30 days, delete)
      await dataRetentionService.createPolicy('video-service', 'transcoding_jobs', 30, 'delete');
      
      // Video fingerprints retention (365 days, delete)
      await dataRetentionService.createPolicy('video-service', 'video_fingerprints', 365, 'delete');
      
      // Copyright matches retention (365 days, delete)
      await dataRetentionService.createPolicy('video-service', 'copyright_matches', 365, 'delete');
      
      // Copyright disputes retention (1825 days, delete - 5 years for legal purposes)
      await dataRetentionService.createPolicy('video-service', 'copyright_disputes', 1825, 'delete');
      
      // Geo restrictions retention (365 days, delete)
      await dataRetentionService.createPolicy('video-service', 'geo_restrictions', 365, 'delete');
      
      // Deleted videos anonymization (365 days, anonymize)
      await dataRetentionService.createPolicy('video-service', 'videos', 365, 'anonymize');
      
      // Archived videos (1825 days, archive - 5 years)
      await dataRetentionService.createPolicy('video-service', 'videos', 1825, 'archive');
      
      console.log('Default data retention policies created');
    } catch (error) {
      console.error('Failed to create default data retention policies', error);
    }
  }

  // Create default policies on startup
  createDefaultPolicies().catch(error => {
    console.error('Failed to create default data retention policies', error);
  });

  // Initialize ClickHouse client
  const clickHouseClient = new ClickHouse({
    url: process.env.CLICKHOUSE_URL || 'http://localhost:8123',
    port: parseInt(process.env.CLICKHOUSE_PORT || '8123'),
    user: process.env.CLICKHOUSE_USER || 'default',
    password: process.env.CLICKHOUSE_PASSWORD || '',
    database: process.env.CLICKHOUSE_DATABASE || 'video_analytics'
  });

  // Initialize and start view aggregator
  viewAggregator = new ViewAggregator(
    videoService,
    videoViewRepository,
    videoRepository,
    clickHouseClient
  );
  viewAggregator.start();

  // Initialize and start scheduled video executor
  scheduledVideoExecutor = new ScheduledVideoExecutor(
    videoService,
    scheduledVideoRepository,
    videoRepository
  );
  scheduledVideoExecutor.start();

  // Initialize and start dispute resolution worker
  const disputeResolutionWorker = new DisputeResolutionWorker(videoService, copyrightDisputeRepository, copyrightMatchRepository);
  disputeResolutionWorker.start();

  // Initialize and start video expiry job
  const videoExpiryJob = new VideoExpiryJob(videoService, videoRepository);
  videoExpiryJob.start();

  // Initialize controllers
  const videoController = new VideoController(videoService);
  const uploadController = new UploadController(videoService);
  const viewController = new ViewController(videoService);
  const copyrightController = new CopyrightController(videoService);
  const scheduledVideoController = new ScheduledVideoController(videoService);
  const collaborativeVideoController = new CollaborativeVideoController(videoService);
  const superChatController = new SuperChatController(videoService);
  const drmController = new DRMController(videoService);
  const geoRestrictionController = new GeoRestrictionController(videoService);
  const dataRetentionController = new DataRetentionController(videoService);
  
  // Register controller routes
  await videoController.registerRoutes(server);
  await uploadController.registerRoutes(server);
  await viewController.registerRoutes(server);
  await copyrightController.registerRoutes(server);
  await scheduledVideoController.registerRoutes(server);
  await collaborativeVideoController.registerRoutes(server);
  await superChatController.registerRoutes(server);
  await drmController.registerRoutes(server);
  await geoRestrictionController.registerRoutes(server);
  await dataRetentionController.registerRoutes(server);
}

// Authentication hook
server.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    // Skip authentication for health check
    if (request.url === '/health') {
      return;
    }
    
    // Skip authentication for TUS routes
    if (request.url.startsWith(config.TUS_PATH)) {
      return;
    }

    // Verify JWT token
    // Type assertion to bypass TypeScript error
    const jwtRequest = request as any;
    await jwtRequest.jwtVerify();
  } catch (err) {
    reply.code(401).send({
      code: 'UNAUTHORIZED',
      message: 'Authentication required',
    });
  }
});

// The error handler is now handled by ErrorHandlingMiddleware

// Start server
async function start() {
  try {
    // Initialize tracing
    initializeTracing();
    
    // Register plugins and routes
    await registerPlugins();
    await registerRoutes();

    // Test database connection
    const client = await dbPool.connect();
    Logger.info('Database connection successful');
    client.release();

    // Start server
    const port = parseInt(config.PORT);
    const host = config.HOST;
    await server.listen({ port, host });
    Logger.info(`Server listening on ${host}:${port}`);
  } catch (err) {
    Logger.error('Error starting server', err as Error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  Logger.info('Shutting down server...');
  await server.close();
  await dbPool.end();
  await dataRetentionDbPool.end();
  
  // Stop background workers
  if (transcodingPoolManager) {
    transcodingPoolManager.stop();
  }
  if (thumbnailGenerator) {
    thumbnailGenerator.stop();
  }
  if (captioningWorker) {
    captioningWorker.stop();
  }
  if (fraudDetectionWorker) {
    fraudDetectionWorker.stop();
  }
  if (drmEnforcer) {
    (drmEnforcer as DRMEnforcer).stop();
  }
  if (geoRestrictionEnforcer) {
    (geoRestrictionEnforcer as GeoRestrictionEnforcer).stop();
  }
  if (aiContentAnalyzer) {
    aiContentAnalyzer.stop();
  }
  if (dataRetentionEnforcementJob) {
    dataRetentionEnforcementJob.stop();
  }
  if (viewAggregator) {
    viewAggregator.stop();
  }
  if (scheduledVideoExecutor) {
    scheduledVideoExecutor.stop();
  }
  
  process.exit(0);
});

// Start the server
if (require.main === module) {
  start();
}

export { server, dbPool };