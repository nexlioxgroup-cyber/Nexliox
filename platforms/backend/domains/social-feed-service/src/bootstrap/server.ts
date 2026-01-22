import fastify, { FastifyInstance, FastifyError, FastifyReply, FastifyRequest } from 'fastify';
// Type assertions to avoid TypeScript errors
const fastifyJwt = require('fastify-jwt');
const fastifyCors = require('fastify-cors');
const fastifyHelmet = require('fastify-helmet');
const fastifyRateLimit = require('fastify-rate-limit');
const fastifySwagger = require('fastify-swagger');

// Import services and controllers
import { Pool } from 'pg';
import { Kafka } from 'kafkajs';
import { PostgreSQLPostRepository } from '../infrastructure/repositories/PostgreSQLPostRepository';
import { PostgreSQLCommentRepository } from '../infrastructure/repositories/PostgreSQLCommentRepository';
import { PostgreSQLLikeRepository } from '../infrastructure/repositories/PostgreSQLLikeRepository';
import { PostgreSQLFeedRepository } from '../infrastructure/repositories/PostgreSQLFeedRepository';
import { SocialFeedServiceImpl } from '../application/services/SocialFeedServiceImpl';
import { PostController } from '../presentation/controllers/PostController';
import { CommentController } from '../presentation/controllers/CommentController';
import { AdvancedCommentController } from '../presentation/controllers/AdvancedCommentController';
import { LikeController } from '../presentation/controllers/LikeController';
import { FeedController } from '../presentation/controllers/FeedController';
import { NotificationServiceImpl } from '../infrastructure/services/NotificationService';
import { FeedGenerationServiceImpl } from '../infrastructure/services/FeedGenerationService';
import { AIGatewayClient } from '../infrastructure/services/AIGatewayClient';
import { RankingServiceImpl } from '../infrastructure/services/RankingService';
import { ContentModerationService } from '../application/services/ContentModerationService';
import { RecommendationServiceImpl } from '../infrastructure/services/RecommendationService';
import { WebSocketService } from '../infrastructure/services/WebSocketService';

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
    
    // AI Gateway
    AI_GATEWAY_URL: process.env.AI_GATEWAY_URL || 'http://ai-gateway:8080',
    AI_GATEWAY_API_KEY: process.env.AI_GATEWAY_API_KEY || '',
    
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

  // Add authentication hook for protected routes
  app.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    // Skip authentication for health check and documentation endpoints
    if (request.url === '/health' || request.url.startsWith('/documentation')) {
      return;
    }
    
    // For other endpoints, require authentication
    try {
      // Cast to any to access jwtVerify method
      await (request as any).jwtVerify();
    } catch (err) {
      reply.status(401).send({ error: 'Unauthorized', message: 'Invalid or missing authentication token' });
    }
  });

  // Swagger documentation
  await app.register(fastifySwagger, {
    routePrefix: '/documentation',
    swagger: {
      info: {
        title: 'Social Feed Service API',
        description: 'API for managing social feeds, posts, comments, and interactions',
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
    return { status: 'ok', service: 'social-feed' };
  });

  // Initialize repositories
  const postRepository = new PostgreSQLPostRepository(dbPool);
  const commentRepository = new PostgreSQLCommentRepository(dbPool);
  const likeRepository = new PostgreSQLLikeRepository(dbPool);
  const feedRepository = new PostgreSQLFeedRepository(dbPool);

  // Initialize infrastructure services
  const notificationService = new NotificationServiceImpl();
  const aiGatewayClient = new AIGatewayClient(config.AI_GATEWAY_URL, config.AI_GATEWAY_API_KEY);
  const rankingService = new RankingServiceImpl(aiGatewayClient);
  const recommendationService = new RecommendationServiceImpl();
  const feedGenerationService = new FeedGenerationServiceImpl(postRepository, rankingService, recommendationService);
  const contentModerationService = new ContentModerationService(aiGatewayClient);

  // Initialize WebSocket service
  const webSocketService = new WebSocketService();

  // Initialize services
  const socialFeedService = new SocialFeedServiceImpl(
    postRepository,
    commentRepository,
    likeRepository,
    feedRepository,
    notificationService,
    feedGenerationService
  );
  
  // Set AI Gateway client
  socialFeedService.setAIGatewayClient(aiGatewayClient);
  
  // Set content moderation service
  socialFeedService.setContentModerationService(contentModerationService);

  // Initialize rate limit service if Redis is configured
  if (process.env.NEXLIOX_REDIS_URL) {
    const { RedisRateLimitService } = await import('../infrastructure/services/RedisRateLimitService');
    const rateLimitService = new RedisRateLimitService(process.env.NEXLIOX_REDIS_URL);
    socialFeedService.setRateLimitService(rateLimitService);
  }

  // Set WebSocket service
  socialFeedService.setWebSocketService(webSocketService);

  // Initialize controllers
  const postController = new PostController(socialFeedService);
  const commentController = new CommentController(socialFeedService);
  const advancedCommentController = new AdvancedCommentController(socialFeedService);
  const likeController = new LikeController(socialFeedService);
  const feedController = new FeedController(socialFeedService);

  // Register controller routes
  await postController.registerRoutes(app);
  await commentController.registerRoutes(app);
  await advancedCommentController.registerRoutes(app);
  await likeController.registerRoutes(app);
  await feedController.registerRoutes(app);

  // After the server is ready, initialize WebSocket service
  app.ready().then(() => {
    webSocketService.initialize(app);
  }, (err: any) => {
    console.error('Error initializing WebSocket service:', err);
  });

  return app;
}