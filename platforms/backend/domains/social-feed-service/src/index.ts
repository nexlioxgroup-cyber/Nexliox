import Fastify, { FastifyInstance } from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifyHelmet from '@fastify/helmet';
import fastifyRateLimit from '@fastify/rate-limit';
import fastifyJWT from '@fastify/jwt';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { config } from './config';
import { logger } from './utils/logger';
import { feedRoutes } from './routes/feed';
import { moodRoutes } from './routes/mood';

// Create Fastify instance
const server: FastifyInstance = Fastify({
  logger: true,
});

// Register plugins
server.register(fastifyCors, {
  origin: config.ALLOWED_ORIGINS,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Persona-ID'],
  credentials: true,
});

server.register(fastifyHelmet);

server.register(fastifyRateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

server.register(fastifyJWT, {
  secret: config.JWT_SECRET,
  expiresIn: config.JWT_EXPIRES_IN,
});

// Swagger documentation
server.register(fastifySwagger, {
  openapi: {
    info: {
      title: 'Social Feed Service API',
      description: 'Social Feed and Mood Inference API for Nexliox Platform',
      version: '1.0.0',
    },
    servers: [
      {
        url: `http://localhost:${config.PORT}`,
        description: 'Development server',
      },
    ],
  },
  exposeRoute: true,
});

server.register(fastifySwaggerUi, {
  routePrefix: '/docs',
});

// Register routes
server.register(feedRoutes, { prefix: '/feeds' });
server.register(moodRoutes, { prefix: '/mood' });

// Health check endpoint
server.get('/health', async (req, res) => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// Error handling
server.setErrorHandler((error, request, reply) => {
  logger.error(error.message || String(error));
  reply.status(500).send({ error: 'Internal Server Error' });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down gracefully');
  await server.close();
});

process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down gracefully');
  await server.close();
});

// Start the server
const start = async () => {
  try {
    await server.listen({ port: config.PORT, host: '0.0.0.0' });
    logger.info(`Social feed service running on port ${config.PORT}`);
  } catch (err) {
    logger.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
};

start();

export { server };