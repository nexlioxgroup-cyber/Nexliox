import Fastify, { FastifyInstance } from 'fastify';
import fastifyCors from 'fastify-cors';
import fastifyHelmet from 'fastify-helmet';
import fastifyRateLimit from 'fastify-rate-limit';
import fastifyJWT from 'fastify-jwt';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { config } from './config';
import { logger } from './utils/logger';
import { recommendationRoutes } from './routes/recommendation';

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
      title: 'Recommendation Engine API',
      description: 'API for personalized recommendations in Nexliox',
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
server.register(recommendationRoutes, { prefix: '/api/v1/recommendations' });

// Health check endpoint
server.get('/health', async (req, res) => {
  return { status: 'OK', timestamp: new Date().toISOString() };
});

// Start the server
const start = async () => {
  try {
    await server.listen({ port: config.PORT || 3009, host: '0.0.0.0' });
    logger.info(`Recommendation Engine running on port ${config.PORT || 3009}`);
  } catch (err) {
    logger.error('Error starting Recommendation Engine:', err);
    process.exit(1);
  }
};

start();

export { server };