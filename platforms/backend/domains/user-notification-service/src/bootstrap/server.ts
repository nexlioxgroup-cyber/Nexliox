import fastify, { FastifyInstance, FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { fastifyJwt, FastifyJWTOptions } from '@fastify/jwt';
import { fastifyCors } from '@fastify/cors';
import { fastifyHelmet } from '@fastify/helmet';
import { fastifyRateLimit } from '@fastify/rate-limit';

// Import services and controllers
import { NotificationController } from '../presentation/controllers/NotificationController';
import { NotificationServiceImpl } from '../application/services/NotificationServiceImpl';
import { WebSocketServer } from '../presentation/realtime/WebSocketServer';
import { NotificationRepositoryImpl } from '../infrastructure/repositories/NotificationRepositoryImpl';
import { NotificationPreferenceRepositoryImpl } from '../infrastructure/repositories/NotificationPreferenceRepositoryImpl';
import { NotificationTemplateRepositoryImpl } from '../infrastructure/repositories/NotificationTemplateRepositoryImpl';
import { FirestoreNotificationRepositoryImpl } from '../infrastructure/repositories/FirestoreNotificationRepositoryImpl';
import { JobScheduler } from '../background-jobs/JobScheduler';

// Define the payload structure for JWT
export interface JwtPayload {
  userId: string;
  userType: 'standard' | 'creator' | 'business';
  deviceId?: string;
  deviceType?: string;
}

export async function bootstrap(): Promise<FastifyInstance> {
  const app: FastifyInstance = fastify({ logger: true });

  // Register plugins with security configurations
  await app.register(fastifyCors, {
    origin: process.env.NEXLIOX_NOTIFICATION_CORS_ORIGIN?.split(',') || ['http://localhost:3000', 'https://nexliox.com'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  });

  await app.register(fastifyHelmet);

  // Advanced rate limiting with different limits for different endpoints
  await app.register(fastifyRateLimit, {
    max: parseInt(process.env.RATE_LIMIT_MAX || '100'),
    timeWindow: process.env.RATE_LIMIT_WINDOW || '1 minute',
    skipOnError: false,
    keyGenerator: (request: FastifyRequest) => {
      // Use user ID or IP address as key
      const user = request.user as any;
      return user?.userId || request.ip || request.socket.remoteAddress || 'unknown';
    }
  });

  // Configure JWT with secure settings
  const jwtSecret = process.env.NEXLIOX_NOTIFICATION_JWT_SECRET;
  if (!jwtSecret) {
    throw new Error('NEXLIOX_NOTIFICATION_JWT_SECRET environment variable is required');
  }
  
  await app.register(fastifyJwt, {
    secret: jwtSecret,
    sign: {
      expiresIn: process.env.JWT_EXPIRATION || '1h',
      algorithm: 'HS256'
    },
    verify: {
      extractPayloadOnly: true
    }
  });

  // Authentication hook to verify JWT on all protected routes
  app.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    // Skip authentication only for health check
    if (request.url === '/health') {
      return;
    }
    
    // All other routes require authentication
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.status(401).send({ error: 'Unauthorized: Invalid or missing JWT token' });
      return;
    }
  });

  // Register routes
  app.get('/health', async () => {
    return { status: 'ok', service: 'user-notification' };
  });

  // Create service instances
  // Use Firestore repository for notifications
  const notificationRepository = new FirestoreNotificationRepositoryImpl();
  const preferenceRepository = new NotificationPreferenceRepositoryImpl();
  const templateRepository = new NotificationTemplateRepositoryImpl();
  
  const notificationService = new NotificationServiceImpl(
    notificationRepository,
    preferenceRepository,
    templateRepository
  );
  
  const notificationController = new NotificationController(notificationService);
  await notificationController.registerRoutes(app);

  // Initialize and start job scheduler
  const jobScheduler = new JobScheduler(
    notificationRepository,
    preferenceRepository,
    templateRepository
  );
  
  jobScheduler.start();
  
  // Gracefully stop jobs on shutdown
  app.addHook('onClose', async () => {
    jobScheduler.stop();
  });

  // Hook to initialize WebSocket server after the HTTP server starts
  app.addHook('onListen', async () => {
    const server = app.server;
    const webSocketServer = new WebSocketServer(server);
    
    // Store the WebSocket server in the app decorator for later use
    app.decorate('webSocketServer', webSocketServer);
  });

  // Comprehensive error handling
  app.setErrorHandler((error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
    const statusCode = error.statusCode || 500;
    const errorId = request.id;
    
    app.log.error({
      errorId,
      message: error.message,
      statusCode,
      stack: error.stack,
      url: request.url
    });
    
    if (statusCode === 401 || statusCode === 403) {
      reply.status(statusCode).send({ 
        error: error.message || 'Unauthorized',
        errorId 
      });
    } else if (statusCode === 400) {
      reply.status(statusCode).send({ 
        error: error.message || 'Bad Request',
        errorId 
      });
    } else {
      reply.status(500).send({ 
        error: 'Internal Server Error',
        errorId 
      });
    }
  });

  return app;
}