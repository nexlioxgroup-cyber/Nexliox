import fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { ProductController } from '../presentation/controllers/ProductController';
import { OrderController } from '../presentation/controllers/OrderController';
import { SellerController } from '../presentation/controllers/SellerController';
import { DisputeController } from '../presentation/controllers/DisputeController';
import { PayoutController } from '../presentation/controllers/PayoutController';
import { SkillRoomController } from '../presentation/controllers/SkillRoomController';
import { CommunityFeatureController } from '../presentation/controllers/CommunityFeatureController';
// Import repository implementations
import { ProductRepositoryImpl } from '../infrastructure/repositories/ProductRepositoryImpl';
import { InventoryLockRepositoryImpl } from '../infrastructure/repositories/InventoryLockRepositoryImpl';
import { OrderRepositoryImpl } from '../infrastructure/repositories/OrderRepositoryImpl';
import { OrderEventRepositoryImpl } from '../infrastructure/repositories/OrderEventRepositoryImpl';
import { DisputeRepositoryImpl } from '../infrastructure/repositories/DisputeRepositoryImpl';
import { SellerProfileRepositoryImpl } from '../infrastructure/repositories/SellerProfileRepositoryImpl';
// Import application services
import { ProductService } from '../application/services/ProductService';
import { OrderService } from '../application/services/OrderService';
import { InventoryService } from '../application/services/InventoryService';
import { SellerService } from '../application/services/SellerService';
import { DisputeService } from '../application/services/DisputeService';
import { PayoutService } from '../application/services/PayoutService';
import { SkillRoomService } from '../application/services/SkillRoomService';
import { CommunityFeatureService } from '../application/services/CommunityFeatureService';
// Import background jobs
import { InventoryCleanupJob } from '../background-jobs/InventoryCleanupJob';
import { OrderReconciliationJob } from '../background-jobs/OrderReconciliationJob';
import { RefundProcessingJob } from '../background-jobs/RefundProcessingJob';
import { FraudDetectionJob } from '../background-jobs/FraudDetectionJob';
import { LedgerCompactionJob } from '../background-jobs/LedgerCompactionJob';
// Import configuration
import { AppConfig } from '../../config/app-config';
import { DatabaseConnection } from '../infrastructure/database/DatabaseConnection';
import { registerAuth } from '../infrastructure/middleware/auth';
import { handleGlobalError } from '../infrastructure/middleware/responseValidator';
import { TracingService } from '../infrastructure/observability/tracing';
import { register as metricsRegister } from '../infrastructure/observability/metrics';

/**
 * Bootstrap the E-Commerce Service application
 */
export async function bootstrap() {
  // Load configuration
  const config = AppConfig.getInstance();
  
  // Initialize tracing
  const tracingService = TracingService.getInstance();
  await tracingService.start();
  
  // Initialize database connection
  const dbConnection = DatabaseConnection.getInstance();
  
  const app = fastify({ logger: true });

  // Register authentication
  await registerAuth(app);

  // Register middleware
  await app.register(cors, {
    origin: config.get('CORS_ORIGIN').split(','),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
    exposedHeaders: ['X-Request-ID'],
    maxAge: 86400, // 24 hours
  });
  
  await app.register(helmet);
  
  await app.register(rateLimit, {
    max: config.get('RATE_LIMIT_MAX'),
    timeWindow: config.get('RATE_LIMIT_WINDOW'),
    // Exclude health endpoint from rate limiting
    allowList: (req) => req.url === '/health',
    skipOnError: true
  });

  // Metrics endpoint
  app.get('/metrics', async (request, reply) => {
    reply.type('text/plain');
    return metricsRegister.metrics();
  });

  // Initialize repositories
  const productRepository = new ProductRepositoryImpl();
  const inventoryLockRepository = new InventoryLockRepositoryImpl();
  const orderRepository = new OrderRepositoryImpl();
  const orderEventRepository = new OrderEventRepositoryImpl();
  const disputeRepository = new DisputeRepositoryImpl();
  const sellerProfileRepository = new SellerProfileRepositoryImpl();

  // Initialize services
  const productService = new ProductService(productRepository, sellerProfileRepository);
  const inventoryService = new InventoryService(inventoryLockRepository, productRepository);
  const orderService = new OrderService(orderRepository, productRepository, inventoryLockRepository, orderEventRepository, inventoryService);
  const sellerService = new SellerService(sellerProfileRepository);
  const disputeService = new DisputeService(disputeRepository, orderRepository);
  const payoutService = new PayoutService();
  const skillRoomService = new SkillRoomService(productRepository);
  const communityFeatureService = new CommunityFeatureService(productRepository);

  // Initialize controllers
  const productController = new ProductController(productService);
  const orderController = new OrderController(orderService);
  const sellerController = new SellerController(sellerService);
  const disputeController = new DisputeController(disputeService);
  const payoutController = new PayoutController(payoutService);
  const skillRoomController = new SkillRoomController(skillRoomService);
  const communityFeatureController = new CommunityFeatureController(communityFeatureService);

  // Register routes
  // Product routes
  app.post('/catalog/products', productController.createProduct.bind(productController));
  app.get('/catalog/products/:id', productController.getProduct.bind(productController));
  app.patch('/catalog/products/:id', productController.updateProduct.bind(productController));
  app.delete('/catalog/products/:id', productController.deleteProduct.bind(productController));
  app.get('/catalog/search', productController.searchProducts.bind(productController));
  
  // Skill room routes
  app.post('/catalog/skill-rooms', productController.createSkillRoom.bind(productController));
  app.get('/catalog/skill-rooms', productController.getSkillRooms.bind(productController));
  
  // Community feature routes
  app.post('/catalog/community-features', productController.createCommunityFeature.bind(productController));
  app.get('/catalog/community-features', productController.getCommunityDrivenProducts.bind(productController));
  app.get('/catalog/community-features/top', productController.getTopCommunityVotedProducts.bind(productController));
  app.post('/catalog/products/:id/vote', productController.addCommunityVote.bind(productController));
  
  // Advanced product search routes
  app.get('/catalog/search-with-filters', productController.searchProductsWithFilters.bind(productController));
  app.get('/catalog/products/type/:type', productController.getProductsByType.bind(productController));
  app.get('/catalog/products/category/:categoryId/type/:type', productController.getProductsByCategoryAndType.bind(productController));
  
  // Payout routes
  app.post('/payouts/initiate', payoutController.initiatePayout.bind(payoutController));
  app.get('/payouts/:id', payoutController.getPayoutById.bind(payoutController));
  app.get('/payouts/user/:userId', payoutController.getPayoutsByUser.bind(payoutController));
  app.get('/payouts/status/:status', payoutController.getPayoutsByStatus.bind(payoutController));
  app.get('/payouts/pending', payoutController.getPendingPayouts.bind(payoutController));
  app.get('/payouts/user/:userId/total', payoutController.getTotalPayoutAmount.bind(payoutController));
  
  // Skill room routes
  app.post('/skill-rooms/book', skillRoomController.bookSkillRoom.bind(skillRoomController));
  app.post('/skill-rooms/:id/cancel', skillRoomController.cancelBooking.bind(skillRoomController));
  app.get('/skill-rooms/bookings/:id', skillRoomController.getBookingById.bind(skillRoomController));
  app.get('/skill-rooms/user/:userId/bookings', skillRoomController.getBookingsByUser.bind(skillRoomController));
  app.get('/skill-rooms/product/:productId/bookings', skillRoomController.getBookingsByProduct.bind(skillRoomController));
  app.get('/skill-rooms/status/:status', skillRoomController.getBookingsByStatus.bind(skillRoomController));
  app.get('/skill-rooms/user/:userId/bookings/upcoming', skillRoomController.getUpcomingBookings.bind(skillRoomController));
  app.get('/skill-rooms/product/:productId/bookings/time-range', skillRoomController.getBookingsByTimeRange.bind(skillRoomController));
  
  // Community feature routes
  app.post('/community-features/submit', communityFeatureController.submitFeature.bind(communityFeatureController));
  app.post('/community-features/:id/vote', communityFeatureController.voteForFeature.bind(communityFeatureController));
  app.get('/community-features/:id/votes', communityFeatureController.getVotesForFeature.bind(communityFeatureController));
  app.get('/community-features/top', communityFeatureController.getTopCommunityFeatures.bind(communityFeatureController));
  app.get('/community-features', communityFeatureController.getAllCommunityFeatures.bind(communityFeatureController));
  app.get('/community-features/category/:categoryId', communityFeatureController.getCommunityFeaturesByCategory.bind(communityFeatureController));
  app.post('/community-features/:id/promote', communityFeatureController.promoteFeature.bind(communityFeatureController));
  app.get('/community-features/:id/vote-count', communityFeatureController.getVoteCount.bind(communityFeatureController));
  app.get('/community-features/user/:userId/voting-history', communityFeatureController.getUserVotingHistory.bind(communityFeatureController));

  // Order routes
  app.post('/orders/checkout', orderController.createOrder.bind(orderController));
  app.post('/orders/:id/confirm', orderController.confirmOrder.bind(orderController));
  app.post('/orders/:id/cancel', orderController.cancelOrder.bind(orderController));
  app.post('/orders/:id/ship', orderController.shipOrder.bind(orderController));
  app.post('/orders/:id/deliver', orderController.deliverOrder.bind(orderController));
  app.get('/orders/:id', orderController.getOrder.bind(orderController));
  app.get('/orders/user/:userId', orderController.getOrdersByUser.bind(orderController));
  app.get('/seller/:sellerId/orders', orderController.getOrdersBySeller.bind(orderController));
  
  // Skill room order routes
  app.post('/orders/skill-room', orderController.createSkillRoomOrder.bind(orderController));
  app.post('/orders/:id/process-payout', orderController.processPayoutForOrder.bind(orderController));

  // Seller routes
  app.post('/sellers', sellerController.createSellerProfile.bind(sellerController));
  app.get('/sellers/:id', sellerController.getSellerProfile.bind(sellerController));
  app.patch('/sellers/:id', sellerController.updateSellerProfile.bind(sellerController));
  app.post('/sellers/:id/kyc', sellerController.updateSellerKycLevel.bind(sellerController));
  app.post('/sellers/:id/status', sellerController.updateSellerStatus.bind(sellerController));
  app.post('/sellers/:id/rating', sellerController.updateSellerRating.bind(sellerController));

  // Dispute routes
  app.post('/orders/:orderId/dispute', disputeController.createDispute.bind(disputeController));
  app.post('/disputes/:id/resolve', disputeController.resolveDispute.bind(disputeController));
  app.get('/disputes/:id', disputeController.getDispute.bind(disputeController));
  app.get('/orders/:orderId/disputes', disputeController.getDisputesByOrder.bind(disputeController));
  app.get('/users/:userId/disputes', disputeController.getDisputesByUser.bind(disputeController));
  app.get('/disputes/unresolved', disputeController.getUnresolvedDisputes.bind(disputeController));

  // Health check endpoint
  app.get('/health', async (request, reply) => {
    // Check database connectivity
    const dbHealthy = await dbConnection.healthCheck();
    
    // Check if we can execute a simple query
    let dbQueryHealthy = false;
    try {
      const dbConnection = DatabaseConnection.getInstance();
      const dbService = dbConnection.getDatabaseService();
      await dbService.query('SELECT 1');
      dbQueryHealthy = true;
    } catch (error) {
      // Database query failed
    }
    
    const overallHealthy = dbHealthy && dbQueryHealthy;
    
    const healthStatus = {
      status: overallHealthy ? 'ok' : 'error',
      service: 'ecommerce-service',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      dependencies: {
        database: {
          status: dbHealthy && dbQueryHealthy ? 'ok' : 'error',
          details: {
            connection: dbHealthy ? 'connected' : 'disconnected',
            query: dbQueryHealthy ? 'ok' : 'failed'
          }
        }
      }
    };
    
    if (!overallHealthy) {
      reply.status(503);
    }
    
    return healthStatus;
  });

  // Global error handler
  app.setErrorHandler(handleGlobalError);

  // Initialize and schedule background jobs
  const inventoryCleanupJob = new InventoryCleanupJob(inventoryService);
  const orderReconciliationJob = new OrderReconciliationJob(orderService);
  const refundProcessingJob = new RefundProcessingJob();
  const fraudDetectionJob = new FraudDetectionJob();
  const ledgerCompactionJob = new LedgerCompactionJob();

  // Schedule jobs (run every 15 minutes)
  inventoryCleanupJob.schedule(15 * 60 * 1000);
  orderReconciliationJob.schedule(15 * 60 * 1000);
  refundProcessingJob.schedule(15 * 60 * 1000);
  fraudDetectionJob.schedule(15 * 60 * 1000);
  ledgerCompactionJob.schedule(15 * 60 * 1000);

  // Graceful shutdown
  process.on('SIGINT', async () => {
    console.log('Received SIGINT. Shutting down gracefully...');
    await dbConnection.close();
    await tracingService.shutdown();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.log('Received SIGTERM. Shutting down gracefully...');
    await dbConnection.close();
    await tracingService.shutdown();
    process.exit(0);
  });

  return app;
}