import fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import { config } from 'dotenv';
import { Pool } from 'pg';

// Import OpenTelemetry instrumentation
import './observability/otel/instrumentation';

// Import services
import { CampaignServiceImpl } from './application/services/CampaignServiceImpl';
import { CreativeServiceImpl } from './application/services/CreativeServiceImpl';
import { AuctionServiceImpl } from './application/services/AuctionServiceImpl';
import { AdPlacementServiceImpl } from './application/services/AdPlacementServiceImpl';
import { AdvertiserServiceImpl } from './application/services/AdvertiserServiceImpl';
import { ImpressionServiceImpl } from './application/services/ImpressionServiceImpl';
import { ClickServiceImpl } from './application/services/ClickServiceImpl';
import { CreatorOptInServiceImpl } from './application/services/CreatorOptInServiceImpl';
import { FraudDetectionServiceImpl } from './application/services/FraudDetectionServiceImpl';
import { ViewabilityServiceImpl } from './application/services/ViewabilityServiceImpl';
import { BillingServiceImpl } from './application/services/BillingServiceImpl';
import { BudgetPacingServiceImpl } from './application/services/BudgetPacingServiceImpl';
import { AnalyticsServiceImpl } from './application/services/AnalyticsServiceImpl';
import { FrequencyCappingServiceImpl } from './application/services/FrequencyCappingServiceImpl';
import { DsrComplianceService } from './application/services/DsrComplianceService';
import { AnalyticsExporter } from './background-jobs/AnalyticsExporter';
import { AlertingServiceImpl } from './application/services/AlertingServiceImpl';
// Import monetization services
import { CoinEarningsServiceImpl } from './application/services/CoinEarningsServiceImpl';
import { PayoutServiceImpl } from './application/services/PayoutServiceImpl';
import { PaidSkillRoomServiceImpl } from './application/services/PaidSkillRoomServiceImpl';
import { FeatureUnlockQuestServiceImpl } from './application/services/FeatureUnlockQuestServiceImpl';
import { UserRewardsServiceImpl } from './application/services/UserRewardsServiceImpl';

// Import repositories
import { PostgreSQLCampaignRepository } from './infrastructure/repositories/PostgreSQLCampaignRepository';
import { PostgreSQLCreativeRepository } from './infrastructure/repositories/PostgreSQLCreativeRepository';
import { PostgreSQLAuctionRepository } from './infrastructure/repositories/PostgreSQLAuctionRepository';
import { PostgreSQLAdPlacementRepository } from './infrastructure/repositories/PostgreSQLAdPlacementRepository';
import { PostgreSQLAdvertiserRepository } from './infrastructure/repositories/PostgreSQLAdvertiserRepository';
import { PostgreSQLImpressionRepository } from './infrastructure/repositories/PostgreSQLImpressionRepository';
import { PostgreSQLClickRepository } from './infrastructure/repositories/PostgreSQLClickRepository';
import { PostgreSQLDsrExportRequestRepository } from './infrastructure/repositories/PostgreSQLDsrExportRequestRepository';
import { PostgreSQLDsrDeletionRequestRepository } from './infrastructure/repositories/PostgreSQLDsrDeletionRequestRepository';
import { PostgreSQLDsrAnonymizationRequestRepository } from './infrastructure/repositories/PostgreSQLDsrAnonymizationRequestRepository';
// Import monetization repositories
import { PostgreSQLCoinEarningRepository } from './infrastructure/repositories/PostgreSQLCoinEarningRepository';
import { PostgreSQLUserCoinsBalanceRepository } from './infrastructure/repositories/PostgreSQLUserCoinsBalanceRepository';
import { PostgreSQLUserRewardRepository } from './infrastructure/repositories/PostgreSQLUserRewardRepository';
import { PostgreSQLPayoutRepository } from './infrastructure/repositories/PostgreSQLPayoutRepository';
import { PostgreSQLPaidSkillRoomRepository } from './infrastructure/repositories/PostgreSQLPaidSkillRoomRepository';
import { PostgreSQLFeatureUnlockQuestRepository } from './infrastructure/repositories/PostgreSQLFeatureUnlockQuestRepository';

// Import infrastructure services
import { AIGatewayClient } from './infrastructure/services/AIGatewayClient';
import { ClickHouseClient } from './infrastructure/services/ClickHouseClient';

// Import controllers
import { AdvertiserController } from './presentation/controllers/AdvertiserController';
import { CampaignController } from './presentation/controllers/CampaignController';
import { CreativeController } from './presentation/controllers/CreativeController';
import { AuctionController } from './presentation/controllers/AuctionController';
import { ImpressionController } from './presentation/controllers/ImpressionController';
import { ClickController } from './presentation/controllers/ClickController';
import { CreatorOptInController } from './presentation/controllers/CreatorOptInController';
import { ComplianceController } from './presentation/controllers/ComplianceController';
// Import monetization controllers
import { CoinEarningsController } from './presentation/controllers/CoinEarningsController';
import { PayoutController } from './presentation/controllers/PayoutController';
import { PaidSkillRoomController } from './presentation/controllers/PaidSkillRoomController';
import { FeatureUnlockQuestController } from './presentation/controllers/FeatureUnlockQuestController';

// Load environment variables
config();

// Initialize Fastify app
const app: FastifyInstance = fastify({ logger: true });

// Register plugins
app.register(cors, {
  origin: process.env.NEXLIOX_MONETIZATION_ADS_CORS_ORIGIN?.split(',') || ['https://app.nexliox.com', 'https://studio.nexliox.com'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  exposedHeaders: ['X-Request-ID'],
  maxAge: 86400 // 24 hours
});

app.register(helmet);
app.register(jwt, {
  secret: process.env.NEXLIOX_MONETIZATION_ADS_JWT_SECRET || 'monetization-ads-secret',
  sign: {
    expiresIn: process.env.NEXLIOX_MONETIZATION_ADS_JWT_EXPIRATION || '1h'
  }
});

app.register(rateLimit, {
  max: parseInt(process.env.NEXLIOX_MONETIZATION_ADS_RATE_LIMIT_MAX_REQUESTS || '100'),
  timeWindow: parseInt(process.env.NEXLIOX_MONETIZATION_ADS_RATE_LIMIT_TIME_WINDOW || '60000')
});

// Initialize database connection with optimized settings for performance
const dbPool = new Pool({
  host: process.env.NEXLIOX_MONETIZATION_ADS_DB_HOST || 'localhost',
  port: parseInt(process.env.NEXLIOX_MONETIZATION_ADS_DB_PORT || '5432'),
  database: process.env.NEXLIOX_MONETIZATION_ADS_DB_NAME || 'monetization_ads',
  user: process.env.NEXLIOX_MONETIZATION_ADS_DB_USER || 'monetization_ads_user',
  password: process.env.NEXLIOX_MONETIZATION_ADS_DB_PASSWORD || 'monetization_ads_password',
  // Optimized connection pool settings for performance
  max: parseInt(process.env.NEXLIOX_MONETIZATION_ADS_DB_POOL_MAX || '20'),
  min: parseInt(process.env.NEXLIOX_MONETIZATION_ADS_DB_POOL_MIN || '5'),
  idleTimeoutMillis: parseInt(process.env.NEXLIOX_MONETIZATION_ADS_DB_IDLE_TIMEOUT || '10000'),
  connectionTimeoutMillis: parseInt(process.env.NEXLIOX_MONETIZATION_ADS_DB_CONNECTION_TIMEOUT || '2000')
});

// Initialize repositories
const advertiserRepository = new PostgreSQLAdvertiserRepository(dbPool);
const campaignRepository = new PostgreSQLCampaignRepository(dbPool);
const creativeRepository = new PostgreSQLCreativeRepository(dbPool);
const auctionRepository = new PostgreSQLAuctionRepository(dbPool);
const adPlacementRepository = new PostgreSQLAdPlacementRepository(dbPool);
const impressionRepository = new PostgreSQLImpressionRepository(dbPool);
const clickRepository = new PostgreSQLClickRepository(dbPool);
const dsrExportRequestRepository = new PostgreSQLDsrExportRequestRepository(dbPool);
const dsrDeletionRequestRepository = new PostgreSQLDsrDeletionRequestRepository(dbPool);
const dsrAnonymizationRequestRepository = new PostgreSQLDsrAnonymizationRequestRepository(dbPool);
// Initialize monetization repositories
const coinEarningRepository = new PostgreSQLCoinEarningRepository(dbPool);
const userCoinsBalanceRepository = new PostgreSQLUserCoinsBalanceRepository(dbPool);
const userRewardRepository = new PostgreSQLUserRewardRepository(dbPool);
const payoutRepository = new PostgreSQLPayoutRepository(dbPool);
const paidSkillRoomRepository = new PostgreSQLPaidSkillRoomRepository(dbPool);
const featureUnlockQuestRepository = new PostgreSQLFeatureUnlockQuestRepository(dbPool);

// Initialize infrastructure services
const aiGatewayClient = new AIGatewayClient(
  process.env.NEXLIOX_MONETIZATION_ADS_AI_GATEWAY_URL || 'http://localhost:3000',
  process.env.NEXLIOX_MONETIZATION_ADS_AI_GATEWAY_API_KEY || 'ai-gateway-api-key'
);

const clickHouseClient = new ClickHouseClient({
  host: process.env.NEXLIOX_MONETIZATION_ADS_CLICKHOUSE_HOST || 'localhost',
  port: parseInt(process.env.NEXLIOX_MONETIZATION_ADS_CLICKHOUSE_PORT || '8123'),
  username: process.env.NEXLIOX_MONETIZATION_ADS_CLICKHOUSE_USER || 'monetization_ads_user',
  password: process.env.NEXLIOX_MONETIZATION_ADS_CLICKHOUSE_PASSWORD || 'monetization_ads_password',
  database: process.env.NEXLIOX_MONETIZATION_ADS_CLICKHOUSE_DATABASE || 'monetization_ads'
});

// Initialize frequency capping service
const frequencyCappingService = new FrequencyCappingServiceImpl();

// Initialize alerting service
const alertingService = new AlertingServiceImpl();

// Initialize DSR compliance service
const dsrComplianceService = new DsrComplianceService(
  dsrExportRequestRepository,
  dsrDeletionRequestRepository,
  dsrAnonymizationRequestRepository,
  impressionRepository,
  clickRepository,
  campaignRepository
);

// Initialize monetization services
const coinEarningsService = new CoinEarningsServiceImpl(userCoinsBalanceRepository, coinEarningRepository);
const userRewardsService = new UserRewardsServiceImpl(userRewardRepository);
const payoutService = new PayoutServiceImpl(payoutRepository, coinEarningsService, userCoinsBalanceRepository);
const paidSkillRoomService = new PaidSkillRoomServiceImpl(paidSkillRoomRepository, coinEarningsService, userCoinsBalanceRepository);
const featureUnlockQuestService = new FeatureUnlockQuestServiceImpl(featureUnlockQuestRepository, userRewardsService, coinEarningsService, userRewardRepository);

// Initialize services
const advertiserService = new AdvertiserServiceImpl(advertiserRepository);
const campaignService = new CampaignServiceImpl(campaignRepository);
const creativeService = new CreativeServiceImpl(creativeRepository);
const auctionService = new AuctionServiceImpl(auctionRepository);
const adPlacementService = new AdPlacementServiceImpl(adPlacementRepository);
const impressionService = new ImpressionServiceImpl(impressionRepository, campaignRepository, frequencyCappingService, coinEarningsService);
const clickService = new ClickServiceImpl(clickRepository, coinEarningsService);
const creatorOptInService = new CreatorOptInServiceImpl(adPlacementRepository);
const fraudDetectionService = new FraudDetectionServiceImpl(aiGatewayClient);
const viewabilityService = new ViewabilityServiceImpl();
const budgetPacingService = new BudgetPacingServiceImpl();
const billingService = new BillingServiceImpl(viewabilityService, campaignRepository, adPlacementRepository);
const analyticsService = new AnalyticsServiceImpl(clickHouseClient, campaignRepository);

// Initialize controllers
const advertiserController = new AdvertiserController(advertiserService);
const campaignController = new CampaignController(campaignService);
const creativeController = new CreativeController(creativeService);
const auctionController = new AuctionController(auctionService);
const impressionController = new ImpressionController(impressionService);
const clickController = new ClickController(clickService);
const creatorOptInController = new CreatorOptInController(creatorOptInService);
const complianceController = new ComplianceController(dsrComplianceService);
// Initialize monetization controllers
const coinEarningsController = new CoinEarningsController(coinEarningsService);
const payoutController = new PayoutController(payoutService);
const paidSkillRoomController = new PaidSkillRoomController(paidSkillRoomService);
const featureUnlockQuestController = new FeatureUnlockQuestController(featureUnlockQuestService);

// Register routes
app.get('/health', async () => {
  // Record a health check metric
  alertingService.incrementCounter('health_checks_total');
  return { status: 'ok', service: 'monetization-ads' };
});

// Register controller routes
advertiserController.registerRoutes(app);
campaignController.registerRoutes(app);
creativeController.registerRoutes(app);
auctionController.registerRoutes(app);
impressionController.registerRoutes(app);
clickController.registerRoutes(app);
creatorOptInController.registerRoutes(app);
complianceController.registerRoutes(app);
// Register monetization controller routes
coinEarningsController.registerRoutes(app);
payoutController.registerRoutes(app);
paidSkillRoomController.registerRoutes(app);
featureUnlockQuestController.registerRoutes(app);

// Error handling
app.setErrorHandler((error, request, reply) => {
  app.log.error(error);
  
  // Send an alert for critical errors
  alertingService.sendAlert('server_error', error.message, 'high');
  
  reply.status(500).send({ error: 'Internal Server Error' });
});

// Initialize background jobs
const analyticsExporter = new AnalyticsExporter(
  analyticsService,
  impressionRepository,
  clickRepository,
  campaignRepository
);

// Start background jobs
analyticsExporter.start();

console.log('Analytics background export started');

// Start server
const port = parseInt(process.env.NEXLIOX_MONETIZATION_ADS_PORT || '3000');
const host = process.env.NEXLIOX_MONETIZATION_ADS_HOST || 'localhost';

app.listen({ port, host }, (err: Error | null, address: string) => {
  if (err) {
    console.error(err);
    // Send a critical alert for server startup failures
    alertingService.sendAlert('server_startup_failure', err.message, 'critical');
    process.exit(1);
  }
  console.log(`Monetization & Ads Service listening at ${address}`);
  
  // Send an alert for successful server startup
  alertingService.sendAlert('server_started', `Service started at ${address}`, 'low');
});