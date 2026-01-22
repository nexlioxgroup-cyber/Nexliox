import { loadConfig } from '../../config/config';
import fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { Pool } from 'pg';

// Import services
import { HelpSupportServiceImpl } from '../application/services/HelpSupportServiceImpl';
import { TriageServiceImpl } from '../application/services/TriageServiceImpl';
import { KBServiceImpl } from '../application/services/KBServiceImpl';
import { EnhancedAuditService } from '../application/services/EnhancedAuditService';

// Import repositories
import { TicketRepositoryImpl } from '../infrastructure/repositories/TicketRepositoryImpl';
import { TicketCommentRepositoryImpl } from '../infrastructure/repositories/TicketCommentRepositoryImpl';
import { SLAPolicyRepositoryImpl } from '../infrastructure/repositories/SLAPolicyRepositoryImpl';
import { SupportAuditRepositoryImpl } from '../infrastructure/repositories/SupportAuditRepositoryImpl';
import { AppealRepositoryImpl } from '../infrastructure/repositories/AppealRepositoryImpl';
import { HelpCircleRepositoryImpl } from '../infrastructure/repositories/HelpCircleRepositoryImpl';

// Import controllers
import { HelpSupportController } from '../presentation/controllers/HelpSupportController';
import { TriageController } from '../presentation/controllers/TriageController';
import { KBController } from '../presentation/controllers/KBController';
import { AuditController } from '../presentation/controllers/AuditController';
import { StatsController } from '../presentation/controllers/StatsController';

// Import background jobs
import { SLAMonitor } from '../background-jobs/SLAMonitor';
import { TicketAutoClose } from '../background-jobs/TicketAutoClose';

// Import security components
import { AuthMiddleware } from '../infrastructure/security/AuthMiddleware';
import { RBACService } from '../infrastructure/security/RBACService';

export interface AppContext {
  config: Awaited<ReturnType<typeof loadConfig>>;
}

export async function bootstrap(): Promise<ReturnType<typeof fastify>> {
  // Load configuration asynchronously
  const config = await loadConfig();
  
  const appContext: AppContext = {
    config
  };

  const app = fastify({ logger: true });

  // Register plugins
  await app.register(cors, {
    origin: config.corsOrigin?.split(',') || ['https://app.nexliox.com', 'https://studio.nexliox.com'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    exposedHeaders: ['X-Request-ID'],
    maxAge: 86400, // 24 hours
  });

  await app.register(helmet);

  await app.register(rateLimit, {
    max: config.rateLimit.maxRequests,
    timeWindow: config.rateLimit.timeWindow
  });

  // Initialize database connection
  const dbPool = new Pool({
    host: config.db.host,
    port: config.db.port,
    database: config.db.database,
    user: config.db.user,
    password: config.db.password,
    ssl: config.db.ssl,
    max: config.db.maxConnections
  });

  // Initialize repositories
  const ticketRepository = new TicketRepositoryImpl(dbPool);
  const ticketCommentRepository = new TicketCommentRepositoryImpl(dbPool);
  const slaPolicyRepository = new SLAPolicyRepositoryImpl(dbPool);
  const supportAuditRepository = new SupportAuditRepositoryImpl(dbPool);
  const appealRepository = new AppealRepositoryImpl();
  const helpCircleRepository = new HelpCircleRepositoryImpl();

  // Initialize services
  const helpSupportService = new HelpSupportServiceImpl(
    ticketRepository,
    ticketCommentRepository,
    slaPolicyRepository,
    supportAuditRepository,
    appealRepository,
    helpCircleRepository
  );

  const triageService = new TriageServiceImpl();
  const kbService = new KBServiceImpl();
  const auditService = new EnhancedAuditService(supportAuditRepository);

  const rbacService = new RBACService();
  const authMiddleware = new AuthMiddleware(rbacService, config.jwtSecret);

  // Decorate app with RBAC service
  app.decorate('rbacService', rbacService);

  // Initialize controllers
  const helpSupportController = new HelpSupportController(helpSupportService);
  const triageController = new TriageController(triageService);
  const kbController = new KBController(kbService);
  const auditController = new AuditController(auditService);
  const statsController = new StatsController(helpSupportService);

  // Initialize background jobs
  const slaMonitor = new SLAMonitor(helpSupportService);
  const ticketAutoClose = new TicketAutoClose(helpSupportService, config.sla.autoCloseDays);

  // Register routes
  app.get('/health', async () => {
    return { status: 'ok', service: 'help-support' };
  });

  helpSupportController.registerRoutes(app);
  triageController.registerRoutes(app);
  kbController.registerRoutes(app);
  auditController.registerRoutes(app);
  statsController.registerRoutes(app);

  // Start background jobs
  slaMonitor.start(config.sla.slaCheckInterval * 60 * 1000);
  ticketAutoClose.start(24 * 60 * 60 * 1000);

  return app;
}