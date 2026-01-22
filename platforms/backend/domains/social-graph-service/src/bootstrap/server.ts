import fastify, { FastifyInstance } from 'fastify';
// Type assertions to avoid TypeScript errors
const fastifyJwt = require('fastify-jwt');
const fastifyCors = require('fastify-cors');
const fastifyHelmet = require('fastify-helmet');
const fastifyRateLimit = require('fastify-rate-limit');
const fastifySwagger = require('fastify-swagger');

// Import services and controllers
import { Pool } from 'pg';
import { Kafka } from 'kafkajs';
import { SocialGraphServiceImpl } from '../application/services/SocialGraphServiceImpl';
import { FollowFarmDetectionService } from '../application/services/FollowFarmDetectionService';
import { CelebrityProtectionService } from '../application/services/CelebrityProtectionService';
import { EdgeController } from '../presentation/controllers/EdgeController';
import { FollowRequestController } from '../presentation/controllers/FollowRequestController';
import { AdvancedSocialController } from '../presentation/controllers/AdvancedSocialController';
import { PostgreSQLEdgeRepository } from '../infrastructure/repositories/PostgreSQLEdgeRepository';
import { PostgreSQLFollowRequestRepository } from '../infrastructure/repositories/PostgreSQLFollowRequestRepository';
import { PostgreSQLCounterRepository } from '../infrastructure/repositories/PostgreSQLCounterRepository';
import { PostgreSQLEdgeAuditRepository } from '../infrastructure/repositories/PostgreSQLEdgeAuditRepository';
import { RedisClient } from '../infrastructure/redis/RedisClient';
import { RedisNeighborCacheRepository } from '../infrastructure/repositories/RedisNeighborCacheRepository';
import { KafkaEventPublisher } from '../infrastructure/eventbus/KafkaEventPublisher';

export async function bootstrap(): Promise<FastifyInstance> {
  const app: FastifyInstance = fastify({ logger: true });

  // Environment configuration
  const config = {
    // Database
    DATABASE_URL: process.env.DATABASE_URL || '',
    DATABASE_POOL_SIZE: parseInt(process.env.DATABASE_POOL_SIZE || '10'),
    DATABASE_SSL: process.env.DATABASE_SSL === 'true',
    
    // Authentication
    JWT_SECRET: process.env.JWT_SECRET || '',
    
    // CORS
    CORS_ORIGINS: process.env.CORS_ORIGINS || 'http://localhost:3000,https://nexliox.com',
    
    // Kafka
    KAFKA_BROKERS: process.env.KAFKA_BROKERS || '',
    KAFKA_SSL: process.env.KAFKA_SSL === 'true',
    
    // Redis
    REDIS_URL: process.env.REDIS_URL || '',
    
    // Server
    HOST: process.env.HOST || '0.0.0.0',
  };

  // Create database connection pool
  const dbPool = new Pool({
    connectionString: config.DATABASE_URL,
    max: config.DATABASE_POOL_SIZE,
    ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
  });

  // Register plugins
  await app.register(fastifyCors, {
    origin: config.CORS_ORIGINS.split(','),
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  });

  await app.register(fastifyHelmet);

  await app.register(fastifyRateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  await app.register(fastifyJwt, {
    secret: config.JWT_SECRET,
    sign: {
      expiresIn: '1h',
    },
  });

  // Swagger documentation
  await app.register(fastifySwagger, {
    routePrefix: '/documentation',
    swagger: {
      info: {
        title: 'Social Graph Service API',
        description: 'API for managing social graph relationships: follows, blocks, mutes',
        version: '1.0.0',
      },
      externalDocs: {
        url: 'https://nexliox.com/docs',
        description: 'Find more info here',
      },
      host: config.HOST,
      schemes: ['http', 'https'],
      consumes: ['application/json'],
      produces: ['application/json'],
      securityDefinitions: {
        bearerAuth: {
          type: 'apiKey',
          name: 'Authorization',
          in: 'header',
        },
      },
    },
    exposeRoute: true,
  });

  // Register routes
  app.get('/health', async () => {
    return { status: 'ok', service: 'social-graph' };
  });

  // Initialize Redis client if Redis URL is provided
  let redisClient: RedisClient | null = null;
  let neighborCacheRepository: RedisNeighborCacheRepository | null = null;
  
  if (config.REDIS_URL) {
    try {
      redisClient = new RedisClient(config.REDIS_URL);
      await redisClient.connect();
      neighborCacheRepository = new RedisNeighborCacheRepository(redisClient.getClient());
    } catch (error) {
      console.error('Failed to initialize Redis client:', error);
    }
  }

  // Initialize Kafka client and event publisher if Kafka brokers are provided
  let kafka: Kafka | null = null;
  let kafkaEventPublisher: KafkaEventPublisher | null = null;
  
  if (config.KAFKA_BROKERS) {
    try {
      kafka = new Kafka({
        clientId: 'social-graph-service',
        brokers: config.KAFKA_BROKERS.split(','),
        ssl: config.KAFKA_SSL
      });
      kafkaEventPublisher = new KafkaEventPublisher(kafka, 'social-graph-events');
      await kafkaEventPublisher.connect();
    } catch (error) {
      console.error('Failed to initialize Kafka client:', error);
    }
  }

  // Initialize repositories
  const edgeRepository = new PostgreSQLEdgeRepository(dbPool);
  const followRequestRepository = new PostgreSQLFollowRequestRepository(dbPool);
  const counterRepository = new PostgreSQLCounterRepository(dbPool);
  const edgeAuditRepository = new PostgreSQLEdgeAuditRepository(dbPool);

  // Initialize services
  const followFarmDetectionService = new FollowFarmDetectionService(
    edgeRepository,
    followRequestRepository,
    config.REDIS_URL || undefined
  );
  
  const celebrityProtectionService = new CelebrityProtectionService(
    counterRepository,
    config.REDIS_URL || undefined
  );
  
  const socialGraphService = new SocialGraphServiceImpl(
    edgeRepository,
    followRequestRepository,
    counterRepository,
    edgeAuditRepository,
    followFarmDetectionService,
    celebrityProtectionService,
    neighborCacheRepository || undefined,
    kafkaEventPublisher || undefined
  );

  // Initialize controllers
  const edgeController = new EdgeController(socialGraphService);
  const followRequestController = new FollowRequestController(socialGraphService);
  const advancedSocialController = new AdvancedSocialController(socialGraphService);

  // Register controller routes
  await edgeController.registerRoutes(app);
  await followRequestController.registerRoutes(app);
  await advancedSocialController.registerRoutes(app);

  return app;
}