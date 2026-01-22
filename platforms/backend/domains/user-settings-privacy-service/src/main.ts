import fastify from 'fastify';
import fastifyJwt from '@fastify/jwt';
import fastifyCors from '@fastify/cors';
import fastifyHelmet from '@fastify/helmet';
import fastifyRateLimit from '@fastify/rate-limit';
import { initializeServer } from './bootstrap/server';

const server = fastify({
  logger: true,
});

// Simple error handler
const errorHandler = (error: any, request: any, reply: any) => {
  console.error('Error occurred:', error);
  const statusCode = error.statusCode || 500;
  reply.status(statusCode).send({
    error: error.name || 'Internal Server Error',
    message: error.message || 'Something went wrong',
    statusCode: statusCode,
  });
};

// Simple logger
const logger = {
  info: (message: string, ...args: any[]) => {
    console.log(`[INFO] ${message}`, ...args);
  },
  error: (message: string, ...args: any[]) => {
    console.error(`[ERROR] ${message}`, ...args);
  },
  warn: (message: string, ...args: any[]) => {
    console.warn(`[WARN] ${message}`, ...args);
  },
  debug: (message: string, ...args: any[]) => {
    console.debug(`[DEBUG] ${message}`, ...args);
  },
};

async function main() {
  try {
    // Register plugins
    await server.register(fastifyCors, {
      origin: process.env.CORS_ORIGIN?.split(',') || ['https://app.nexliox.com', 'https://studio.nexliox.com'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
      exposedHeaders: ['X-Request-ID'],
      maxAge: 86400, // 24 hours
    });
    
    await server.register(fastifyHelmet, {
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:", "https:"],
          scriptSrc: ["'self'"],
          connectSrc: ["'self'"],
        },
      },
    });
    
    await server.register(fastifyRateLimit, {
      max: 100,
      timeWindow: '1 minute',
    });
    
    // Register error handler
    server.setErrorHandler(errorHandler);

    // Initialize server components
    await initializeServer(server);

    // Start server
    const port = parseInt(process.env.PORT || '8080', 10);
    const host = process.env.HOST || '0.0.0.0';
    
    await server.listen({ port, host });
    logger.info(`User Settings & Privacy Service listening on ${host}:${port}`);
  } catch (err) {
    logger.error('Failed to start User Settings & Privacy Service:', err);
    process.exit(1);
  }
}

main();