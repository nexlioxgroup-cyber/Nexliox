import fastify from 'fastify';
import { initializeTelemetry } from '@bootstrap/telemetry';
import { getConfig } from '@bootstrap/config';
import { SearchController } from '@presentation/controllers/SearchController';
import { AutocompleteController } from '@presentation/controllers/AutocompleteController';
import { TrendingController } from '@presentation/controllers/TrendingController';
import { ComplianceController } from '@presentation/controllers/ComplianceController';
import { PersonalizedSearchController } from '@presentation/controllers/PersonalizedSearchController';
import { SemanticDriftController } from '@presentation/controllers/SemanticDriftController';
import { IndexingThrottlingController } from '@presentation/controllers/IndexingThrottlingController';
import { PersonalizedSearchService } from '@application/services/PersonalizedSearchService';
import { RealTimeIndexingWorker } from '@background-jobs/RealTimeIndexingWorker';
import { EventualConsistencyWorker } from '@background-jobs/EventualConsistencyWorker';
import { SemanticDriftMonitor } from '@infrastructure/monitoring/SemanticDriftMonitor';
import { VectorDbClient } from '@infrastructure/vectordb/VectorDbClient';
import { AlertingService } from '@infrastructure/alerting/AlertingService';
import { IndexingThrottler } from '@infrastructure/throttling/IndexingThrottler';
import { Pool } from 'pg';
import { AuditLogCleanupJob } from '@background-jobs/AuditLogCleanupJob';

export async function bootstrap() {
  // Initialize telemetry
  initializeTelemetry();
  
  // Get configuration
  const config = getConfig();
  
  // Create Fastify server
  const server = fastify({
    logger: {
      level: config.logLevel,
    },
  });
  
  // Create database pool for audit logging
  const dbPool = new Pool({
    host: config.postgresHost,
    port: config.postgresPort,
    user: config.postgresUser,
    password: config.postgresPassword,
    database: config.postgresDatabase,
  });
  
  // Register routes
  server.get('/health', async () => {
    return { status: 'ok', service: 'search-discovery' };
  });
  
  server.get('/', async () => {
    return { message: 'Search & Discovery Service - Nexliox Platform' };
  });
  
  // Register controllers
  const searchController = new SearchController();
  const autocompleteController = new AutocompleteController();
  const trendingController = new TrendingController();
  const complianceController = new ComplianceController();
  const personalizedSearchController = new PersonalizedSearchController(new PersonalizedSearchService());
  
  await searchController.registerRoutes(server);
  await autocompleteController.registerRoutes(server);
  await trendingController.registerRoutes(server);
  await complianceController.registerRoutes(server);
  await personalizedSearchController.registerRoutes(server);
  
  // Start semantic drift monitoring
  const vectorDbClient = new VectorDbClient();
  const alertingService = new AlertingService();
  const semanticDriftMonitor = new SemanticDriftMonitor(
    vectorDbClient,
    alertingService,
    0.1, // drift threshold
    3600000 // check interval (1 hour)
  );
  
  // Register semantic drift controller after semanticDriftMonitor is created
  const semanticDriftController = new SemanticDriftController(semanticDriftMonitor);
  await semanticDriftController.registerRoutes(server);
  
  // Register indexing throttling controller
  const indexingThrottlingController = new IndexingThrottlingController(new IndexingThrottler());
  await indexingThrottlingController.registerRoutes(server);
  
  try {
    await semanticDriftMonitor.startMonitoring();
    console.log('Semantic drift monitoring started successfully');
  } catch (error) {
    console.error('Failed to start semantic drift monitoring:', error);
  }
  
  // Start server
  try {
    await server.listen({ 
      port: config.port, 
      host: config.host 
    });
    console.log(`Search & Discovery Service listening on ${config.host}:${config.port}`);
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
  
  // Start real-time indexing worker
  const realTimeIndexingWorker = new RealTimeIndexingWorker();
  try {
    await realTimeIndexingWorker.start();
    console.log('Real-time indexing worker started successfully');
  } catch (error) {
    console.error('Failed to start real-time indexing worker:', error);
  }
  
  // Start eventual consistency worker
  const eventualConsistencyWorker = new EventualConsistencyWorker();
  try {
    // Run in background without waiting for it to start
    eventualConsistencyWorker.start().catch(error => {
      console.error('Failed to start eventual consistency worker:', error);
    });
    console.log('Eventual consistency worker started successfully');
  } catch (error) {
    console.error('Failed to start eventual consistency worker:', error);
  }
  
  // Start audit log cleanup job
  const auditLogCleanupJob = new AuditLogCleanupJob(dbPool);
  try {
    await auditLogCleanupJob.start();
    console.log('Audit log cleanup job started successfully');
  } catch (error) {
    console.error('Failed to start audit log cleanup job:', error);
  }
  
  // Graceful shutdown
  process.on('SIGINT', async () => {
    console.log('Shutting down Search & Discovery Service...');
    await server.close();
    await realTimeIndexingWorker.stop();
    await eventualConsistencyWorker.stop();
    await semanticDriftMonitor.stopMonitoring();
    await auditLogCleanupJob.stop();
    await dbPool.end();
    process.exit(0);
  });
}