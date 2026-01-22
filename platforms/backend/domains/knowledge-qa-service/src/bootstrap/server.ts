import { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { registerRoutes } from '@presentation/routes';
import { initializeDatabase } from '@infrastructure/database';
import { initializeRedis } from '@infrastructure/redis';
import { initializeKafka } from '@infrastructure/kafka';
import { errorHandler } from '@src/bootstrap/error-handler';
import { AuthMiddleware } from '@infrastructure/security/AuthMiddleware';
import { RateLimitingMiddleware } from '@infrastructure/security/RateLimitingMiddleware';
import { InputValidationMiddleware } from '@infrastructure/security/InputValidationMiddleware';
import { initializeTracer } from '@observability/tracing';
import { initializeMetricsCollector, getMetrics } from '@observability/metrics';
// import helmet from '@fastify/helmet';

export async function bootstrap(app: FastifyInstance): Promise<void> {
  // Register error handler
  app.setErrorHandler(errorHandler);

  // Register security middleware
  // await app.register(helmet);

  // Register CORS
  await app.register(cors, {
    origin: process.env.NEXLIOX_KNOWLEDGE_QA_CORS_ORIGIN?.split(',') || ['https://app.nexliox.com', 'https://studio.nexliox.com'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    exposedHeaders: ['X-Request-ID'],
    maxAge: 86400, // 24 hours
  });

  // Initialize observability
  initializeTracer('knowledge-qa-service');
  initializeMetricsCollector('knowledge-qa-service');

  // Initialize infrastructure
  await initializeDatabase();
  await initializeRedis();
  await initializeKafka();

  // Initialize rate limiting middleware
  const rateLimitingMiddleware = new RateLimitingMiddleware(60000, 100); // 100 requests per minute
  
  // Initialize input validation middleware
  const inputValidationMiddleware = new InputValidationMiddleware();
  
  // Initialize authentication middleware
  const jwtSecret = process.env.NEXLIOX_KNOWLEDGE_QA_JWT_SECRET || 'default-secret';
  const authMiddleware = new AuthMiddleware(jwtSecret);
  
  // Register global middleware
  app.addHook('onRequest', (request, reply, done) => {
    // Apply rate limiting
    rateLimitingMiddleware.limit(request, reply, (err?: Error | null) => {
      if (err) return done(err);
      
      // Record request start time for duration metrics
      (request as any).startTime = Date.now();
      done();
    });
  });
  
  app.addHook('preParsing', (request, reply, payload, done) => {
    inputValidationMiddleware.validateBody(request, reply, (err?: Error | null) => done(err));
  });
  
  app.addHook('preHandler', (request, reply, done) => {
    inputValidationMiddleware.validateQuery(request, reply, (err?: Error | null) => {
      if (err) return done(err);
      inputValidationMiddleware.validateParams(request, reply, (err?: Error | null) => {
        if (err) return done(err);
        authMiddleware.authenticate(request, reply, done);
      });
    });
  });
  
  app.addHook('onResponse', (request, reply, done) => {
    // Record HTTP request metrics
    const { method, url } = request;
    const statusCode = reply.statusCode;
    
    // Import the metrics functions here to avoid circular dependencies
    import('@observability/metrics').then(metrics => {
      metrics.incrementHttpRequestCount(method, url, statusCode);
      
      // Record HTTP request duration metrics
      const startTime = (request as any).startTime;
      if (startTime) {
        const duration = (Date.now() - startTime) / 1000; // Convert to seconds
        metrics.recordHttpRequestDuration(method, url, duration);
      }
    }).catch(err => {
      console.error('Failed to record HTTP request metrics:', err);
    });
    
    done();
  });

  // Register routes
  await registerRoutes(app);

  // Add health check endpoint
  app.get('/health', async () => {
    return { status: 'ok', service: 'knowledge-qa-service' };
  });

  // Add readiness check endpoint
  app.get('/ready', async () => {
    return { status: 'ready', service: 'knowledge-qa-service' };
  });
  
  // Add metrics endpoint
  app.get('/metrics', async (request, reply) => {
    const metrics = await getMetrics();
    reply.header('Content-Type', 'text/plain; version=0.0.4');
    return metrics;
  });
}