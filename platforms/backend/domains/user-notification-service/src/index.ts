import Fastify, { FastifyInstance } from 'fastify';
import fastifyCors from 'fastify-cors';
import fastifyHelmet from 'fastify-helmet';
import fastifyRateLimit from 'fastify-rate-limit';
import fastifyJWT from 'fastify-jwt';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { config } from './config';
import { logger } from './utils/logger';
import { notificationRoutes } from './routes/notification';

// Create Fastify instance
const server: FastifyInstance = Fastify({
  logger: true,
});

// Register plugins
server.register(fastifyCors, {
  origin: config.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

server.register(fastifyHelmet);

server.register(fastifyRateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

server.register(fastifyJWT, {
  secret: config.JWT_SECRET || 'default_secret',
});

// Swagger documentation
server.register(fastifySwagger, {
  swagger: {
    info: {
      title: 'User Notification Service API',
      description: 'API for managing user notifications in Nexliox',
      version: '1.0.0',
    },
    externalDocs: {
      url: 'https://docs.nexliox.com',
      description: 'Find more info here',
    },
  },
  exposeRoute: true,
  hideUntagged: true,
});

server.register(fastifySwaggerUi, {
  routePrefix: '/docs',
});

// Register routes
server.register(notificationRoutes, { prefix: '/api/v1/notifications' });

// Health check endpoint
server.get('/health', async (req, res) => {
  return { status: 'OK', timestamp: new Date().toISOString() };
});

// Start the server
const start = async () => {
  try {
    await server.listen({ port: config.PORT || 3011, host: '0.0.0.0' });
    logger.info(`User Notification Service running on port ${config.PORT || 3011}`);
  } catch (err) {
    logger.error('Error starting User Notification Service:', err);
    process.exit(1);
  }
};

start();

export { server };