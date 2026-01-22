import fastify, { FastifyInstance, FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { fastifyCors } from '@fastify/cors';
import { fastifyHelmet } from '@fastify/helmet';
import { fastifyRateLimit } from '@fastify/rate-limit';
import { fastifyJwt } from '@fastify/jwt';

// Import services
import { DynamicRoomServiceImpl } from '../application/services/DynamicRoomServiceImpl';
import { EventServiceImpl } from '../application/services/EventServiceImpl';
import { HangoutRoomServiceImpl } from '../application/services/HangoutRoomServiceImpl';
import { IntegrationServiceImpl } from '../application/services/IntegrationServiceImpl';
import { LocalStoryServiceImpl } from '../application/services/LocalStoryServiceImpl';
import { RSVPServiceImpl } from '../application/services/RSVPServiceImpl';
import { TicketServiceImpl } from '../application/services/TicketServiceImpl';
import { ScheduledJobServiceImpl } from '../application/services/ScheduledJobServiceImpl';
import { HealthCheckService } from '../application/services/HealthCheckService';

// Import repositories
import { EventRepositoryImpl } from '../infrastructure/repositories/EventRepositoryImpl';
import { HangoutRoomRepositoryImpl } from '../infrastructure/repositories/HangoutRoomRepositoryImpl';
import { LocalStoryRepositoryImpl } from '../infrastructure/repositories/LocalStoryRepositoryImpl';
import { RSVPRepositoryImpl } from '../infrastructure/repositories/RSVPRepositoryImpl';
import { TicketRepositoryImpl } from '../infrastructure/repositories/TicketRepositoryImpl';
import { ScheduledJobRepositoryImpl } from '../infrastructure/repositories/ScheduledJobRepositoryImpl';

// Import controllers
import { DynamicRoomController } from '../presentation/controllers/DynamicRoomController';
import { EventController } from '../presentation/controllers/EventController';
import { HangoutRoomController } from '../presentation/controllers/HangoutRoomController';
import { LocalStoryController } from '../presentation/controllers/LocalStoryController';
import { RSVPController } from '../presentation/controllers/RSVPController';
import { TicketController } from '../presentation/controllers/TicketController';
import { ScheduledJobController } from '../presentation/controllers/ScheduledJobController';
import { HealthCheckController } from '../presentation/controllers/HealthCheckController';

// Import background jobs
import { JobScheduler } from '../background-jobs/JobScheduler';
import { ReminderDispatchJob } from '../background-jobs/ReminderDispatchJob';
import { TicketIssuanceJob } from '../background-jobs/TicketIssuanceJob';
import { ScheduledJobExecutor } from '../background-jobs/ScheduledJobExecutor';
import { ExpiredRSVPCleanupJob } from '../background-jobs/ExpiredRSVPCleanupJob';

// Import database connection
import { Pool } from 'pg';
import { metricsMiddleware, register } from '../infrastructure/observability/metrics';

// Import OpenTelemetry
import '../infrastructure/observability/tracing';

// Import custom errors
import { EventsSchedulingError } from '../infrastructure/errors/CustomErrors';

// Import JWT service
import { initializeJWTService, getJWTService } from '../infrastructure/middleware/AuthMiddleware';

export async function bootstrap(): Promise<FastifyInstance> {
  const app: FastifyInstance = fastify({ logger: true });

  // Add metrics middleware
  app.addHook('onRequest', metricsMiddleware);

  // Database connection
  const db = new Pool({
    host: process.env.NEXLIOX_EVENTS_SCHEDULING_DB_HOST || 'localhost',
    port: parseInt(process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PORT || '5432'),
    database: process.env.NEXLIOX_EVENTS_SCHEDULING_DB_NAME || 'nexliox_events',
    user: process.env.NEXLIOX_EVENTS_SCHEDULING_DB_USER || 'postgres',
    password: process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PASSWORD || 'postgres',
  });

  // Register plugins
  await app.register(fastifyCors, {
    origin: process.env.NEXLIOX_EVENTS_SCHEDULING_CORS_ORIGIN?.split(',') || ['https://app.nexliox.com', 'https://studio.nexliox.com'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    exposedHeaders: ['X-Request-ID'],
    maxAge: 86400, // 24 hours
  });

  await app.register(fastifyHelmet);

  await app.register(fastifyRateLimit, {
    max: 100,
    timeWindow: '1 minute',
    // Add Redis store for distributed rate limiting in production
    // redis: new Redis(process.env.REDIS_URL),
    allowList: ['127.0.0.1'], // Allowlist for health checks
    skipOnError: false,
  });

  // Initialize JWT service
  const jwtSecret = process.env.NEXLIOX_EVENTS_SCHEDULING_JWT_SECRET || 'nexliox-events-scheduling-secret';
  initializeJWTService(jwtSecret);
  
  // Register JWT plugin
  await app.register(fastifyJwt, {
    secret: jwtSecret
  });
  
  // Make JWT service available on app instance for testing
  (app as any).jwtService = getJWTService();

  // Initialize repositories
  const eventRepository = new EventRepositoryImpl(db);
  const hangoutRoomRepository = new HangoutRoomRepositoryImpl(db);
  const localStoryRepository = new LocalStoryRepositoryImpl(db);
  const rsvpRepository = new RSVPRepositoryImpl(db);
  const ticketRepository = new TicketRepositoryImpl(db);
  const scheduledJobRepository = new ScheduledJobRepositoryImpl(db);

  // Initialize services
  const eventService = new EventServiceImpl(eventRepository);
  const hangoutRoomService = new HangoutRoomServiceImpl(hangoutRoomRepository);
  const localStoryService = new LocalStoryServiceImpl(localStoryRepository);
  const rsvpService = new RSVPServiceImpl(rsvpRepository);
  const ticketService = new TicketServiceImpl(ticketRepository);
  const scheduledJobService = new ScheduledJobServiceImpl(scheduledJobRepository);
  const healthCheckService = new HealthCheckService(db);
  const dynamicRoomService = new DynamicRoomServiceImpl(hangoutRoomService);
  const integrationService = new IntegrationServiceImpl();

  // Initialize background jobs
  const reminderDispatchJob = new ReminderDispatchJob(scheduledJobService, eventService, rsvpService);
  const ticketIssuanceJob = new TicketIssuanceJob(ticketService);
  const scheduledJobExecutor = new ScheduledJobExecutor(scheduledJobService);
  const expiredRSVPCleanupJob = new ExpiredRSVPCleanupJob(rsvpService, ticketService);
  
  // Initialize job scheduler
  const jobScheduler = new JobScheduler(
    reminderDispatchJob,
    ticketIssuanceJob,
    scheduledJobExecutor,
    expiredRSVPCleanupJob
  );
  
  // Start job scheduler
  jobScheduler.start();
  
  // Initialize controllers
  const eventController = new EventController(eventService);
  const hangoutRoomController = new HangoutRoomController(hangoutRoomService);
  const localStoryController = new LocalStoryController(localStoryService);
  const rsvpController = new RSVPController(rsvpService);
  const ticketController = new TicketController(ticketService);
  const scheduledJobController = new ScheduledJobController(scheduledJobService);
  const healthCheckController = new HealthCheckController(healthCheckService);
  const dynamicRoomController = new DynamicRoomController(dynamicRoomService);

    // Register routes
  await eventController.registerRoutes(app);
  await hangoutRoomController.registerRoutes(app);
  await localStoryController.registerRoutes(app);
  await rsvpController.registerRoutes(app);
  await ticketController.registerRoutes(app);
  await scheduledJobController.registerRoutes(app);
  await healthCheckController.registerRoutes(app);
  await dynamicRoomController.registerRoutes(app);

  // Metrics endpoint
  app.get('/metrics', async (_request: any, reply: any) => {
    const metrics = await register.metrics();
    reply.type('text/plain').send(metrics);
  });

  // Error handling
  app.setErrorHandler((error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
    app.log.error(error);
    
    // Handle custom errors
    if (error instanceof EventsSchedulingError) {
      return reply.status(error.statusCode).send({
        error: {
          code: error.code,
          message: error.message,
          details: error.details
        }
      });
    }
    
    // Handle general errors
    return reply.status(500).send({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Internal Server Error'
      }
    });
  });

  // Graceful shutdown
  const shutdown = () => {
    console.log('Shutting down...');
    jobScheduler.stop();
    db.end();
    process.exit(0);
  };
  
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  return app;
}