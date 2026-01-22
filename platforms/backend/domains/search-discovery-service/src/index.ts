import Fastify, { FastifyInstance } from 'fastify';
import fastifyCors from 'fastify-cors';
import fastifyHelmet from 'fastify-helmet';
import fastifyRateLimit from 'fastify-rate-limit';
import fastifyJWT from 'fastify-jwt';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { Client } from '@elastic/elasticsearch';
import { config } from './config';
import { logger } from './utils/logger';
import { searchRoutes } from './routes/search';

// Create Fastify instance
const server: FastifyInstance = Fastify({
  logger: true,
});

// Initialize Elasticsearch client
const esClient = new Client({
  node: config.ELASTICSEARCH_URL || 'http://localhost:9200',
  auth: {
    username: config.ELASTICSEARCH_USERNAME || 'elastic',
    password: config.ELASTICSEARCH_PASSWORD || 'changeme',
  },
  tls: {
    rejectUnauthorized: false
  }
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
      title: 'Search & Discovery Service API',
      description: 'API for searching and discovering content in Nexliox',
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
server.register(searchRoutes, { prefix: '/api/v1/search' });

// Health check endpoint
server.get('/health', async (req, res) => {
  try {
    // Check Elasticsearch connection
    await esClient.cluster.health();
    return { status: 'OK', timestamp: new Date().toISOString(), services: { elasticsearch: 'healthy' } };
  } catch (error) {
    logger.error('Health check failed:', error);
    res.status(503);
    return { status: 'ERROR', timestamp: new Date().toISOString(), services: { elasticsearch: 'unhealthy' } };
  }
});

// Start the server
const start = async () => {
  try {
    // Test Elasticsearch connection
    await esClient.cluster.health();
    logger.info('Connected to Elasticsearch');
    
    await server.listen({ port: config.PORT || 3008, host: '0.0.0.0' });
    logger.info(`Search & Discovery Service running on port ${config.PORT || 3008}`);
  } catch (err) {
    logger.error('Error starting Search & Discovery Service:', err);
    process.exit(1);
  }
};

start();

export { server };