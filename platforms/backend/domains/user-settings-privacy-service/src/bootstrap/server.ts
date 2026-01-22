import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
// import { logger } from '@nexliox/logging';
import { SettingsController } from '../presentation/controllers/SettingsController';
import { DSRController } from '../presentation/controllers/DSRController';
import { OAuthController } from '../presentation/controllers/OAuthController';
import { UserSettingsService } from '../application/services/UserSettingsService';
import { DSRService } from '../application/services/DSRService';
import { createAESCryptoService } from '../infrastructure/services/AESCryptoService';
import { createRBACService } from '../application/services/RBACService';
import { createLegalHoldService } from '../infrastructure/services/LegalHoldService';
import { metricsService } from '../infrastructure/metrics';
import { createNotificationService } from '../infrastructure/services/NotificationService';
import { createS3Service } from '../infrastructure/services/S3Service';
import { PostgresUserSettingsRepository } from '../infrastructure/repositories/PostgresUserSettingsRepository';
import { createKafkaService } from '../infrastructure/services/KafkaService';
import { initOpenTelemetry } from '../infrastructure/opentelemetry';
import { PostgresDSRRepository } from '../infrastructure/repositories/PostgresDSRRepository';
import { PostgresConsentAuditRepository } from '../infrastructure/repositories/PostgresConsentAuditRepository';
import { RedisClient } from '../infrastructure/redis-client';
import { Pool } from 'pg';

/**
 * Initialize server components
 * @param server Fastify instance
 */
export async function initializeServer(server: FastifyInstance): Promise<void> {
  // Create database connection pool
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false
  });

  // Create Redis client
  const redisClient = new RedisClient(process.env.REDIS_URL || 'redis://localhost:6379');
  await redisClient.connect();

  // Create repositories
  const userSettingsRepository = new PostgresUserSettingsRepository(pool);
  const dsrRepository = new PostgresDSRRepository(pool);
  const consentAuditRepository = new PostgresConsentAuditRepository(pool);

  // Create services
  const cryptoSecret = process.env.AES_SECRET || 'change_this_to_a_very_long_secret_string_32_ch';
  // Optional Kafka service
  const kafkaBrokers = process.env.NEXLIOX_KAFKA_BROKERS || process.env.NEXLIOX_KAFKA_BROKERS;
  const kafkaService = createKafkaService(kafkaBrokers);

  // Initialize OpenTelemetry if configured
  initOpenTelemetry();

  const aes = createAESCryptoService(cryptoSecret);
  const rbacService = createRBACService(redisClient);
  const legalHoldService = createLegalHoldService(redisClient);

  const userSettingsService = new UserSettingsService(userSettingsRepository, consentAuditRepository, redisClient, aes, kafkaService);

  // Optional S3 service
  const s3Bucket = process.env.S3_BUCKET;
  const s3Service = s3Bucket ? createS3Service(s3Bucket, process.env.AWS_REGION) : undefined;

  const notificationService = createNotificationService(redisClient);

  const dsrService = new DSRService(
    dsrRepository,
    userSettingsRepository,
    consentAuditRepository,
    redisClient,
    rbacService,
    legalHoldService,
    s3Service,
    notificationService
  );

  // Optionally start background jobs
  if (process.env.RUN_BACKGROUND_JOBS === 'true') {
    const { DSRProcessor } = await import('../background-jobs/DSRProcessor');
    const { createOAuthTokenRotator } = await import('../background-jobs/OAuthTokenRotator');
    const dsrProcessor = new DSRProcessor(new Pool({ connectionString: process.env.DATABASE_URL }), redisClient as any);
    dsrProcessor.start();
    const rotator = createOAuthTokenRotator(new Pool({ connectionString: process.env.DATABASE_URL }), redisClient as any, aes);
    rotator.start();
  }

  // Create controllers
  const jwtSecret = process.env.JWT_SECRET || 'nexliox_jwt_secret';
  const settingsController = new SettingsController(userSettingsService, jwtSecret);
  const dsrController = new DSRController(dsrService, s3Service);
  const oauthController = new OAuthController(userSettingsService);

  // Register routes
  server.get('/health', async () => {
    return { status: 'ok', service: 'user-settings-privacy-service' };
  });

  // Register controller routes
  settingsController.registerRoutes(server);
  dsrController.registerRoutes(server);
  oauthController.registerRoutes(server);

  // Register 404 handler
  server.setNotFoundHandler((req: FastifyRequest, res: FastifyReply) => {
    res.status(404).send({
      error: 'Not Found',
      message: `Route ${req.method}:${req.url} not found`,
      statusCode: 404,
    });
  });

  // Add server cleanup
  server.addHook('onClose', async () => {
    await pool.end();
    await redisClient.disconnect();
  });

  // Expose metrics endpoint
  server.get('/metrics', async () => {
    return metricsService.getPrometheusMetrics();
  });

  // console.log('Server components initialized');
}