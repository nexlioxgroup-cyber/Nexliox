import fastify from 'fastify';
import { initializeTelemetry } from '@bootstrap/telemetry';
import { getConfig } from '@bootstrap/config';
import { PaymentController } from '@presentation/controllers/PaymentController';
import { LedgerController } from '@presentation/controllers/LedgerController';
import { PayoutController } from '@presentation/controllers/PayoutController';
import { DisputeController } from '@presentation/controllers/DisputeController';
import { CoinEarningController } from '@presentation/controllers/CoinEarningController';
import { LedgerService } from '@application/services/LedgerService';
import { PayoutService } from '@application/services/PayoutService';
import { KycService } from '@application/services/KycService';
import { EconomyService } from '@application/services/EconomyService';
import { CoinEarningService } from '@application/services/CoinEarningService';
import { EscrowService } from '@application/services/EscrowService';
import { LedgerEntryRepositoryImpl } from '@infrastructure/repositories/LedgerEntryRepositoryImpl';
import { PayoutRepositoryImpl } from '@infrastructure/repositories/PayoutRepositoryImpl';
import { EscrowRepositoryImpl } from '@infrastructure/repositories/EscrowRepositoryImpl';
import { WalletRepositoryImpl } from '@infrastructure/repositories/WalletRepositoryImpl';
import { TransactionRepositoryImpl } from '@infrastructure/repositories/TransactionRepositoryImpl';
import { PaymentIntentRepositoryImpl } from '@infrastructure/repositories/PaymentIntentRepositoryImpl';
import { AuditLogRepositoryImpl } from '@infrastructure/repositories/AuditLogRepositoryImpl';
import { RefundRepository } from '@infrastructure/repositories/RefundRepositoryImpl';
import { LedgerReconciliationWorker } from '@background-jobs/LedgerReconciliationWorker';
import { EscrowAutoReleaseWorker } from '@background-jobs/EscrowAutoReleaseWorker';
import { AuditLogCleanupWorker } from '@background-jobs/AuditLogCleanupWorker';
import { PCIComplianceService } from '@application/services/PCIComplianceService';
import { ClickHouseClient } from '@infrastructure/services/ClickHouseClient';
import { AnalyticsServiceImpl } from '@application/services/AnalyticsServiceImpl';
import { AnalyticsExporter } from '@background-jobs/AnalyticsExporter';
import { KafkaProducerService } from '@infrastructure/services/KafkaProducerService';
import { NotificationServiceImpl } from '@application/services/NotificationService';
import { NotificationWorker } from '@background-jobs/NotificationWorker';
import { DisputeRepositoryImpl } from '@infrastructure/repositories/DisputeRepositoryImpl';
import { MetricsServiceImpl } from '@infrastructure/services/MetricsService';
import { MetricsCollector } from '@background-jobs/MetricsCollector';
import { DisputeServiceImpl } from '@application/services/DisputeService';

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
  
  // Add authentication hook for protected routes
  server.addHook('onRequest', async (request, reply) => {
    // Skip authentication for health check endpoint
    if (request.url === '/health' || request.url === '/') {
      return;
    }
    
    // For other endpoints, require authentication
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      reply.status(401).send({ error: 'Unauthorized', details: 'Missing or invalid authentication token' });
      return;
    }
    
    // Simple token validation (in a real implementation, you would verify the JWT)
    const token = authHeader.substring(7);
    if (!token || token.length < 10) {
      reply.status(401).send({ error: 'Unauthorized', details: 'Invalid authentication token' });
      return;
    }
    
    // Set user context (in a real implementation, you would decode the JWT)
    (request as any).user = { id: 'user-id-from-token' };
  });
  
  // Register routes
  server.get('/health', async () => {
    return { status: 'ok', service: 'payments-orchestration' };
  });
  
  server.get('/', async () => {
    return { message: 'Payments Orchestration Service - Nexliox Platform' };
  });
  
  // Register repositories
  const ledgerEntryRepository = new LedgerEntryRepositoryImpl();
  const payoutRepository = new PayoutRepositoryImpl();
  const escrowRepository = new EscrowRepositoryImpl();
  const paymentIntentRepository = new PaymentIntentRepositoryImpl();
  const auditLogRepository = new AuditLogRepositoryImpl();
  const refundRepository = new RefundRepository();
  const disputeRepository = new DisputeRepositoryImpl();
  const walletRepository = new WalletRepositoryImpl();
  const transactionRepository = new TransactionRepositoryImpl();
  
  // Register services with dependency injection
  const ledgerService = new LedgerService(ledgerEntryRepository);
  const kycService = new KycService();
  const escrowService = new EscrowService(escrowRepository, paymentIntentRepository);
  const payoutService = new PayoutService(payoutRepository, kycService);
  const economyService = new EconomyService(payoutService, payoutRepository, kycService);
  const coinEarningService = new CoinEarningService(economyService, walletRepository, transactionRepository, kycService);
  const disputeService = new DisputeServiceImpl(disputeRepository, paymentIntentRepository, ledgerService);
  
  // Initialize Kafka producer service
  const kafkaProducerService = new KafkaProducerService();
  await kafkaProducerService.initialize();
  
  // Initialize notification service
  const notificationService = new NotificationServiceImpl(kafkaProducerService);
  
  // Initialize metrics service
  const metricsService = new MetricsServiceImpl();
  
  // Initialize ClickHouse client and analytics service
  const clickHouseClient = new ClickHouseClient();
  const analyticsService = new AnalyticsServiceImpl(clickHouseClient);
  
  // Initialize PCI compliance service with audit log repository
  const pciComplianceService = new PCIComplianceService({
    encryptionKey: process.env.NEXLIOX_PCI_ENCRYPTION_KEY || 'default-encryption-key',
    tokenizationEnabled: true,
    auditLoggingEnabled: true,
    maxRetries: 3
  }, ledgerService, auditLogRepository);
  
  // Register controllers with dependency injection
  const paymentController = new PaymentController(ledgerService, pciComplianceService);
  const ledgerController = new LedgerController(ledgerService);
  const payoutController = new PayoutController(payoutService);
  const disputeController = new DisputeController(disputeService);
  const coinEarningController = new CoinEarningController(coinEarningService);
  
  await paymentController.registerRoutes(server);
  await ledgerController.registerRoutes(server);
  await payoutController.registerRoutes(server);
  await disputeController.registerRoutes(server);
  await coinEarningController.registerRoutes(server);
  
  // Start reconciliation worker
  const reconciliationWorker = new LedgerReconciliationWorker(ledgerEntryRepository, paymentIntentRepository);
  reconciliationWorker.start();
  
  // Start escrow auto-release worker
  const escrowAutoReleaseWorker = new EscrowAutoReleaseWorker(escrowService);
  escrowAutoReleaseWorker.start();
  
  // Start audit log cleanup worker
  const auditLogCleanupWorker = new AuditLogCleanupWorker(pciComplianceService);
  auditLogCleanupWorker.start();
  
  // Start notification worker
  const notificationWorker = new NotificationWorker(
    notificationService,
    paymentIntentRepository,
    payoutRepository,
    refundRepository,
    disputeRepository
  );
  notificationWorker.start();
  
  // Start analytics exporter
  const analyticsExporter = new AnalyticsExporter(
    analyticsService,
    paymentIntentRepository,
    payoutRepository,
    refundRepository
  );
  analyticsExporter.start();
  
  // Start metrics collector
  const metricsCollector = new MetricsCollector(
    metricsService,
    paymentIntentRepository,
    payoutRepository,
    refundRepository,
    disputeRepository,
    escrowRepository,
    ledgerEntryRepository
  );
  metricsCollector.start();
  
  // Start server
  try {
    await server.listen({ 
      port: config.port, 
      host: config.host 
    });
    console.log(`Payments Orchestration Service listening on ${config.host}:${config.port}`);
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
  
  // Graceful shutdown
  process.on('SIGINT', async () => {
    console.log('Shutting down Payments Orchestration Service...');
    reconciliationWorker.stop();
    escrowAutoReleaseWorker.stop();
    auditLogCleanupWorker.stop();
    notificationWorker.stop();
    analyticsExporter.stop();
    metricsCollector.stop();
    await kafkaProducerService.disconnect();
    await server.close();
    await ledgerEntryRepository.close();
    await payoutRepository.close();
    await escrowRepository.close();
    await paymentIntentRepository.close();
    await auditLogRepository.close();
    await refundRepository.close();
    await disputeRepository.close();
    await walletRepository.close();
    await transactionRepository.close();
    process.exit(0);
  });
}