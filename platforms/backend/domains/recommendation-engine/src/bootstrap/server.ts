import fastify, { FastifyInstance } from 'fastify';
import { Pool } from 'pg';
import Redis from 'ioredis';
import { Config } from './config';
import { Container } from './di-container';
import { RecommendationController } from '../presentation/controllers/RecommendationController';
import { AdminController } from '../presentation/controllers/AdminController';

export async function createServer(config: Config, db: Pool, redis: Redis, container: Container): Promise<FastifyInstance> {
  const server: FastifyInstance = fastify({
    logger: {
      level: config.logLevel,
    },
  });

  // Register health check endpoint
  server.get('/health', async () => {
    return { status: 'ok', service: config.serviceName };
  });

  // Register readiness check endpoint
  server.get('/ready', async () => {
    try {
      // Check database connection
      await db.query('SELECT 1');
      
      // Check Redis connection
      await redis.ping();
      
      return { status: 'ready', service: config.serviceName };
    } catch (error: any) {
      server.log.error('Readiness check failed:', error.message || error);
      return { status: 'not ready', service: config.serviceName };
    }
  });

  // Register routes
  server.get('/', async () => {
    return { 
      message: 'Recommendation Engine Service', 
      version: '1.0.0',
      service: config.serviceName 
    };
  });

  // Initialize controllers
  const recommendationController = new RecommendationController(container.recommendationService);
  const adminController = new AdminController(container.algorithmModelRepository);
  
  // Register controller routes
  await recommendationController.registerRoutes(server);
  await adminController.registerRoutes(server);

  // Error handling
  server.setErrorHandler((error: any, request, reply) => {
    server.log.error(error.message || error);
    reply.status(500).send({ error: 'Internal Server Error' });
  });

  return server;
}