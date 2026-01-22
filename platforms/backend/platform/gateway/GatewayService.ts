import fastify, { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fastifyJwt from '@fastify/jwt';
import fastifyRateLimit from '@fastify/rate-limit';
import fastifyCors from '@fastify/cors';
import helmet from '@fastify/helmet';

import { createClient } from 'redis';

/**
 * Nexliox API Gateway Service
 * 
 * Unified entry point for all client requests
 * Responsibilities:
 * - JWT token validation
 * - Rate limiting via Redis
 * - Request/response normalization
 * - Service routing
 * - Centralized error handling
 */

export interface GatewayConfig {
  port: number;
  host: string;
  jwtSecret: string;
  redisUrl: string;
  corsOrigin: string | string[];
  services: Record<string, { url: string; description: string }>; // service registry
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

/**
 * Standard API Response Wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
    timestamp: string;
  };
  meta?: {
    requestId: string;
    timestamp: string;
    version: string;
  };
}

/**
 * Public routes that don't require authentication
 */
const PUBLIC_ROUTES = [
  '/auth/login',
  '/auth/signup',
  '/auth/forgot-password',
  '/auth/verify-otp',
  '/auth/refresh-token',
  '/health',
  '/health/ready',
  '/health/live',
  '/api/services',
  '/docs',
  '/swagger'
];

export class GatewayService {
  private server: FastifyInstance;
  private config: GatewayConfig;
  private redis: any;

  constructor(config: GatewayConfig) {
    this.config = config;
    this.redis = createClient({ url: config.redisUrl });
    

    
    this.server = fastify({ 
      logger: {
        level: config.logLevel,
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard'
          }
        }
      },
      trustProxy: true
    });
    
    this.setupMiddleware();
    this.setupHealthChecks();
    this.setupRoutes();
  }

  /**
   * Setup all middleware
   */
  private setupMiddleware(): void {
    // CORS
    this.server.register(fastifyCors, {
      origin: this.config.corsOrigin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-Request-ID']
    });

    // Helmet - Security headers
    this.server.register(helmet, {
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' }
    });

    // JWT
    this.server.register(fastifyJwt, {
      secret: this.config.jwtSecret,
      sign: { expiresIn: '24h' }
    });

    // Rate limiting
    this.server.register(fastifyRateLimit, {
      redis: this.redis,
      max: 100,
      timeWindow: '1 minute'
    });

    // Request ID injection
    this.server.addHook('onRequest', async (request: FastifyRequest) => {
      request.id = request.headers['x-request-id'] as string || 
                   `gateway-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    });

    // Authentication middleware
    this.server.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
      const isPublicRoute = PUBLIC_ROUTES.some(route => request.url.includes(route));
      
      if (!isPublicRoute) {
        try {
          await request.jwtVerify();
        } catch (error) {
          return reply.status(401).send({
            success: false,
            error: {
              code: 'UNAUTHORIZED',
              message: 'Invalid or missing authentication token',
              timestamp: new Date().toISOString()
            },
            meta: {
              requestId: request.id,
              timestamp: new Date().toISOString(),
              version: '1.0'
            }
          });
        }
      }
    });

    // Request logging
    this.server.addHook('onRequest', async (request: FastifyRequest) => {
      (this.server.log as any).info({
        requestId: request.id,
        method: request.method,
        path: request.url,
        userId: (request.user as any)?.sub,
        ip: request.ip,
        timestamp: new Date().toISOString()
      }, `[${request.method}] ${request.url}`);
    });

    // Global error handler
    this.server.setErrorHandler((error, request, reply) => {
      (this.server.log as any).error({
        requestId: request.id,
        error: error.message,
        stack: error.stack
      }, 'Gateway error');
      
      reply.status(error.statusCode || 500).send({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: error.message || 'Internal server error',
          timestamp: new Date().toISOString()
        },
        meta: {
          requestId: request.id,
          timestamp: new Date().toISOString(),
          version: '1.0'
        }
      });
    });
  }

  /**
   * Setup health check endpoints
   */
  private setupHealthChecks(): void {
    this.server.get('/health', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const redisHealth = await this.redis.ping();
        return {
          success: true,
          data: {
            status: 'healthy',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            redis: redisHealth === 'PONG' ? 'connected' : 'disconnected'
          },
          meta: {
            requestId: request.id,
            timestamp: new Date().toISOString(),
            version: '1.0'
          }
        };
      } catch (error) {
        return reply.status(503).send({
          success: false,
          error: {
            code: 'SERVICE_UNHEALTHY',
            message: 'Service health check failed',
            timestamp: new Date().toISOString()
          },
          meta: {
            requestId: request.id,
            timestamp: new Date().toISOString(),
            version: '1.0'
          }
        });
      }
    });

    this.server.get('/health/ready', async (request: FastifyRequest, reply: FastifyReply) => {
      return {
        success: true,
        data: { ready: true },
        meta: {
          requestId: request.id,
          timestamp: new Date().toISOString(),
          version: '1.0'
        }
      };
    });

    this.server.get('/health/live', async (request: FastifyRequest, reply: FastifyReply) => {
      return {
        success: true,
        data: { alive: true },
        meta: {
          requestId: request.id,
          timestamp: new Date().toISOString(),
          version: '1.0'
        }
      };
    });

    // API services registry
    this.server.get('/api/services', async (request: FastifyRequest, reply: FastifyReply) => {
      return {
        success: true,
        data: {
          gateway: 'Nexliox API Gateway v1.0',
          services: Object.entries(this.config.services).map(([name, config]) => ({
            name,
            path: name,
            description: config.description,
            url: config.url
          })),
          publicRoutes: PUBLIC_ROUTES
        },
        meta: {
          requestId: request.id,
          timestamp: new Date().toISOString(),
          version: '1.0'
        }
      };
    });
  }

  /**
   * Setup service routes by proxying to backend services
   */
  private setupRoutes(): void {
    // Register proxy routes for each service
    for (const [prefix, service] of Object.entries(this.config.services)) {
      const serviceUrl = service.url;
      
      // Forward all HTTP methods to the target service
      ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].forEach(method => {
        this.server.route({
          method: method as any,
          url: `/${prefix}/*`,
          handler: async (request: FastifyRequest, reply: FastifyReply) => {
            try {
              const path = request.url.replace(`/${prefix}`, '');
              const targetUrl = `${serviceUrl}${path}`;
              
              const headers: Record<string, string> = {};
              // Copy headers from original request, ensuring they're strings
              for (const [key, value] of Object.entries(request.headers)) {
                if (value !== undefined) {
                  headers[key] = Array.isArray(value) ? value[0] : value;
                }
              }
              headers['X-Request-ID'] = request.id;
              headers['X-Forwarded-For'] = request.ip;
              headers['X-Gateway'] = 'nexliox-gateway/1.0';
              
              // Remove headers that shouldn't be forwarded
              delete (headers as any)['host'];
              
              const body = ['GET', 'DELETE'].includes(method) ? undefined : request.body;
              
              const response = await fetch(targetUrl, {
                method,
                headers,
                body: body ? JSON.stringify(body) : undefined
              });
              
              const data = await response.json();
              return reply.status(response.status).send(data);
            } catch (error: any) {
              (this.server.log as any).error({
                requestId: request.id,
                service: prefix,
                error: error.message
              }, `Service error: ${prefix}`);
              
              return reply.status(502).send({
                success: false,
                error: {
                  code: 'SERVICE_UNAVAILABLE',
                  message: `Service temporarily unavailable: ${service.description}`,
                  timestamp: new Date().toISOString()
                },
                meta: {
                  requestId: request.id,
                  timestamp: new Date().toISOString(),
                  version: '1.0'
                }
              });
            }
          }
        });
      });
    }
  }

  /**
   * Start the gateway server
   */
  async start(): Promise<void> {
    try {
      await this.redis.connect();
      await this.server.listen({ port: this.config.port, host: this.config.host });
      (this.server.log as any).info(`🚀 API Gateway listening on http://${this.config.host}:${this.config.port}`);
      (this.server.log as any).info(`📋 Available services: ${Object.keys(this.config.services).length}`);
    } catch (error) {
      (this.server.log as any).error(error, 'Failed to start API Gateway');
      throw error;
    }
  }

  /**
   * Stop the gateway server
   */
  async stop(): Promise<void> {
    await this.server.close();
    await this.redis.disconnect();
    (this.server.log as any).info('API Gateway stopped');
  }

  /**
   * Get the Fastify instance
   */
  getServer(): FastifyInstance {
    return this.server;
  }
}

/**
 * Factory function to create and start gateway from environment
 */
export async function createAndStartGateway(): Promise<GatewayService> {
  const config: GatewayConfig = {
    port: parseInt(process.env.GATEWAY_PORT || '8000', 10),
    host: process.env.GATEWAY_HOST || '0.0.0.0',
    jwtSecret: process.env.JWT_SECRET || 'dev-gateway-secret-change-in-production',
    redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
    corsOrigin: process.env.CORS_ORIGIN?.split(',') || '*',
    logLevel: (process.env.LOG_LEVEL || 'info') as any,
    services: {
      auth: { 
        url: process.env.AUTH_SERVICE_URL || 'http://localhost:3000',
        description: 'Authentication & Identity Service'
      },
      users: { 
        url: process.env.PROFILE_SERVICE_URL || 'http://localhost:3001',
        description: 'User Profile Service'
      },
      posts: { 
        url: process.env.FEED_SERVICE_URL || 'http://localhost:3002',
        description: 'Social Feed Service'
      },
      feeds: { 
        url: process.env.FEED_SERVICE_URL || 'http://localhost:3002',
        description: 'Social Feed Service'
      },
      chat: { 
        url: process.env.CHAT_SERVICE_URL || 'http://localhost:3003',
        description: 'Chat & Calls Service'
      },
      videos: { 
        url: process.env.VIDEO_SERVICE_URL || 'http://localhost:3004',
        description: 'Video Service'
      },
      catalog: { 
        url: process.env.ECOMMERCE_SERVICE_URL || 'http://localhost:3005',
        description: 'E-Commerce Service'
      },
      payments: { 
        url: process.env.PAYMENTS_SERVICE_URL || 'http://localhost:3006',
        description: 'Payments Service'
      },
      notifications: { 
        url: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3007',
        description: 'Notification Service'
      },
      search: { 
        url: process.env.SEARCH_SERVICE_URL || 'http://localhost:3008',
        description: 'Search & Discovery Service'
      },
      settings: { 
        url: process.env.SETTINGS_SERVICE_URL || 'http://localhost:3009',
        description: 'Settings & Privacy Service'
      }
    }
  };
  
  const gateway = new GatewayService(config);
  await gateway.start();
  
  // Graceful shutdown
  const signals = ['SIGINT', 'SIGTERM'];
  signals.forEach(signal => {
    process.on(signal, async () => {
      console.log(`\nReceived ${signal}, shutting down gracefully...`);
      await gateway.stop();
      process.exit(0);
    });
  });
  
  return gateway;
}

// Start if run directly
// if (import.meta.url === `file://${process.argv[1]}`) {
//   createAndStartGateway().catch(error => {
//     console.error('Failed to start gateway:', error);
//     process.exit(1);
//   });
// }
