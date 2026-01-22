import Fastify, { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifyHelmet from '@fastify/helmet';
import fastifyRateLimit from '@fastify/rate-limit';
import fastifyJWT from '@fastify/jwt';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { config } from './config';
import { logger } from './utils/logger';
import { eventsRoutes } from './routes/events';

// Create Fastify instance
const server: FastifyInstance = Fastify({
  logger: true,
});

// Register plugins
server.register(fastifyCors, {
  origin: config.CORS_ORIGIN,
});

server.register(fastifyHelmet, {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  crossOriginEmbedderPolicy: true,
  crossOriginOpenerPolicy: true,
});

server.register(fastifyRateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

server.register(fastifyJWT, {
  secret: config.JWT_SECRET,
});

server.register(fastifySwagger, {
  swagger: {
    info: {
      title: 'Events Scheduling Service API',
      description: 'API for managing events and scheduling in the Nexliox platform',
      version: '1.0.0',
    },
    externalDocs: {
      url: 'https://docs.nexliox.com',
      description: 'Find more info here',
    },
    host: 'localhost:3013',
    schemes: ['http'],
    consumes: ['application/json'],
    produces: ['application/json'],
  },
  exposeRoute: true,
});

server.register(fastifySwaggerUi, {
  routePrefix: '/docs',
  uiConfig: {
    deepLinking: false,
    docExpansion: 'full',
  },
});

// Register routes
server.register(eventsRoutes, { prefix: '/api/v1' });

// Error handler
server.setErrorHandler((error: any, request: FastifyRequest, reply: FastifyReply) => {
  logger.error(`Error occurred: ${error.message}`, error);
  reply.status(500).send({ 
    success: false, 
    message: 'Internal server error',
    error: config.NODE_ENV === 'development' ? error.message : undefined
  });
});

// Health check endpoint
server.get('/health', async (req, res) => {
  res.send({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'events-scheduling-service'
  });
});

// Start the server
const start = async () => {
  try {
    await server.listen({ port: config.PORT, host: '0.0.0.0' });
    logger.info(`Events Scheduling Service listening on port ${config.PORT}`);
  } catch (err) {
    logger.error('Error starting server:', err);
    process.exit(1);
  }
};

start();

export default server;