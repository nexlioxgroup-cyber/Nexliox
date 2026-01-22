import fastify, { FastifyInstance, FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { fastifyCors } from '@fastify/cors';
import { fastifyHelmet } from '@fastify/helmet';
import { fastifyRateLimit } from '@fastify/rate-limit';

// Import services and controllers
import { Pool } from 'pg';
import { PostgreSQLProfileRepository } from '../infrastructure/repositories';
import { ProfileServiceImpl } from '../application/services/ProfileServiceImpl';
import { ProfileService } from '../application/services/ProfileService';
import { ProfileController } from '../presentation/controllers/ProfileController';
import { RedisRateLimitService } from '../infrastructure/services/RedisRateLimitService';
import { AdvancedRateLimitService } from '../infrastructure/services/AdvancedRateLimitService';
// import { JWTAuthService } from '../infrastructure/services/JWTAuthService';
import { AESCryptoService } from '../infrastructure/services/AESCryptoService';
import { SimpleRBACService } from '../infrastructure/services/SimpleRBACService';
import { SimpleMetricsService } from '../infrastructure/services/SimpleMetricsService';
import { RedisCacheService } from '../infrastructure/services/RedisCacheService';

// Import background jobs
import { KYCStatusPoller, ProfileMetricsSnapshotter, AuditLogCompactor, ProfileCacheInvalidator } from '../background-jobs';

export async function bootstrap(): Promise<{ fastifyApp: FastifyInstance, profileService: ProfileService }> {
  const app: FastifyInstance = fastify({ logger: true });

  // Register plugins
  await app.register(fastifyCors, {
    origin: process.env.NEXLIOX_USER_PROFILE_CORS_ORIGIN?.split(',') || ['https://app.nexliox.com', 'https://studio.nexliox.com'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    exposedHeaders: ['X-Request-ID'],
    maxAge: 86400, // 24 hours
  });

  await app.register(fastifyHelmet);

  await app.register(fastifyRateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  // Initialize database connection
  const pool = new Pool({
    host: process.env.NEXLIOX_DB_HOST,
    port: parseInt(process.env.NEXLIOX_DB_PORT || '5432'),
    database: process.env.NEXLIOX_DB_NAME,
    user: process.env.NEXLIOX_DB_USER,
    password: process.env.NEXLIOX_DB_PASSWORD_REF
  });

  // Initialize services
  const profileRepository = new PostgreSQLProfileRepository(pool);
  const profileService = new ProfileServiceImpl(profileRepository);
  
  // Initialize advanced rate limit service if Redis is configured
  if (process.env.NEXLIOX_REDIS_URL) {
    const rateLimitService = new AdvancedRateLimitService(process.env.NEXLIOX_REDIS_URL, profileRepository);
    profileService.setRateLimitService(rateLimitService);
  }
  
  // Initialize auth service if secret is configured
  // if (process.env.NEXLIOX_USER_PROFILE_JWT_SECRET) {
  //   const authService = new JWTAuthService(process.env.NEXLIOX_USER_PROFILE_JWT_SECRET);
  //   profileService.setAuthService(authService);
  // }
  
  // Initialize crypto service if secret is configured
  if (process.env.NEXLIOX_USER_PROFILE_CRYPTO_SECRET) {
    const cryptoService = new AESCryptoService(process.env.NEXLIOX_USER_PROFILE_CRYPTO_SECRET);
    profileService.setCryptoService(cryptoService);
    profileRepository.setCryptoService(cryptoService);
  }
  
  // Initialize RBAC service
  const rbacService = new SimpleRBACService();
  profileService.setRBACService(rbacService);
  
  // Initialize metrics service
  const metricsService = new SimpleMetricsService();
  profileService.setMetricsService(metricsService);
  
  // Initialize cache service if Redis is configured
  if (process.env.NEXLIOX_REDIS_URL) {
    const cacheService = new RedisCacheService(process.env.NEXLIOX_REDIS_URL);
    profileService.setCacheService(cacheService);
  }
  
  const profileController = new ProfileController(profileService);

  // Register routes
  app.get('/health', async () => {
    return { status: 'ok', service: 'user-profile' };
  });
  
  // Add metrics endpoint
  app.get('/metrics', async () => {
    return metricsService.getMetrics();
  });

  // Register profile routes
  await profileController.registerRoutes(app);

  // Initialize background jobs
  const kycStatusPoller = new KYCStatusPoller(profileService);
  const profileMetricsSnapshotter = new ProfileMetricsSnapshotter(profileService, profileRepository);
  const auditLogCompactor = new AuditLogCompactor(profileService, profileRepository);
  const profileCacheInvalidator = new ProfileCacheInvalidator(profileService, profileRepository);
  
  // Start background jobs
  kycStatusPoller.start();
  profileMetricsSnapshotter.start();
  auditLogCompactor.start();
  profileCacheInvalidator.start();
  
  // Error handling
  app.setErrorHandler((error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
    app.log.error(error);
    reply.status(500).send({ error: 'Internal Server Error' });
  });

  return { fastifyApp: app, profileService };
}