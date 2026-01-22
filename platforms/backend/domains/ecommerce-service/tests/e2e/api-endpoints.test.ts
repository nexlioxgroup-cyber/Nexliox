import { bootstrap } from '../../src/bootstrap/server';
import { FastifyInstance } from 'fastify';
import { DatabaseConnection } from '../../src/infrastructure/database/DatabaseConnection';
import { DatabaseService } from '../../src/infrastructure/database/DatabaseService';

describe('E-Commerce Service API Endpoints', () => {
  let app: FastifyInstance;
  let dbService: DatabaseService;

  beforeAll(async () => {
    // Initialize the application
    app = await bootstrap();
    
    // Initialize database connection
    const dbConnection = DatabaseConnection.getInstance();
    dbService = dbConnection.getDatabaseService();
  });

  beforeEach(async () => {
    // Clean up database before each test
    await dbService.query('DELETE FROM disputes');
    await dbService.query('DELETE FROM order_events');
    await dbService.query('DELETE FROM inventory_locks');
    await dbService.query('DELETE FROM orders');
    await dbService.query('DELETE FROM products');
    await dbService.query('DELETE FROM seller_profiles');
  });

  afterAll(async () => {
    // Clean up database after all tests
    await dbService.query('DELETE FROM disputes');
    await dbService.query('DELETE FROM order_events');
    await dbService.query('DELETE FROM inventory_locks');
    await dbService.query('DELETE FROM orders');
    await dbService.query('DELETE FROM products');
    await dbService.query('DELETE FROM seller_profiles');
    
    // Close the application
    await app.close();
  });

  describe('Health Check Endpoint', () => {
    it('should return healthy status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/health'
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.status).toBe('ok');
      expect(body.service).toBe('ecommerce-service');
      expect(body.dependencies.database.status).toBe('ok');
    });
  });

  describe('Metrics Endpoint', () => {
    it('should return metrics', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/metrics'
      });

      expect(response.statusCode).toBe(200);
      expect(response.headers['content-type']).toContain('text/plain');
      expect(response.body).toContain('process_cpu_user_seconds_total');
    });
  });

  describe('Product Endpoints', () => {
    it('should create, retrieve, update, and delete products', async () => {
      // First create a seller profile
      const sellerProfileResponse = await app.inject({
        method: 'POST',
        url: '/sellers',
        payload: {
          userId: 'user-123',
          kycLevel: 'level_2',
          rating: 4.5,
          status: 'active'
        }
      });

      expect(sellerProfileResponse.statusCode).toBe(201);

      // Create a product
      const createResponse = await app.inject({
        method: 'POST',
        url: '/catalog/products',
        payload: {
          name: 'Test Product',
          description: 'Test Description',
          mediaRefs: ['image1.jpg', 'image2.jpg'],
          price: 99.99,
          inventoryCount: 10,
          aiModerationScore: 0.95,
          categoryId: 'category-123',
          sellerId: 'user-123'
        }
      });

      expect(createResponse.statusCode).toBe(201);
      const createdProduct = JSON.parse(createResponse.body);
      expect(createdProduct.name).toBe('Test Product');
      expect(createdProduct.price).toBe(99.99);

      // Retrieve the product
      const getResponse = await app.inject({
        method: 'GET',
        url: `/catalog/products/${createdProduct.id}`
      });

      expect(getResponse.statusCode).toBe(200);
      const retrievedProduct = JSON.parse(getResponse.body);
      expect(retrievedProduct.id).toBe(createdProduct.id);
      expect(retrievedProduct.name).toBe('Test Product');

      // Update the product
      const updateResponse = await app.inject({
        method: 'PATCH',
        url: `/catalog/products/${createdProduct.id}`,
        payload: {
          name: 'Updated Product',
          price: 199.99
        }
      });

      expect(updateResponse.statusCode).toBe(200);
      const updatedProduct = JSON.parse(updateResponse.body);
      expect(updatedProduct.name).toBe('Updated Product');
      expect(updatedProduct.price).toBe(199.99);

      // Search for the product
      const searchResponse = await app.inject({
        method: 'GET',
        url: '/catalog/search?q=Updated'
      });

      expect(searchResponse.statusCode).toBe(200);
      const searchResults = JSON.parse(searchResponse.body);
      expect(searchResults.length).toBeGreaterThan(0);
      expect(searchResults[0].name).toBe('Updated Product');

      // Delete the product
      const deleteResponse = await app.inject({
        method: 'DELETE',
        url: `/catalog/products/${createdProduct.id}`
      });

      expect(deleteResponse.statusCode).toBe(204);

      // Verify product is deleted
      const getDeletedResponse = await app.inject({
        method: 'GET',
        url: `/catalog/products/${createdProduct.id}`
      });

      expect(getDeletedResponse.statusCode).toBe(404);
    });
  });

  describe('Seller Endpoints', () => {
    it('should create, retrieve, and update seller profiles', async () => {
      // Create a seller profile
      const createResponse = await app.inject({
        method: 'POST',
        url: '/sellers',
        payload: {
          userId: 'user-456',
          kycLevel: 'level_2',
          rating: 4.2,
          status: 'active'
        }
      });

      expect(createResponse.statusCode).toBe(201);
      const createdSeller = JSON.parse(createResponse.body);
      expect(createdSeller.userId).toBe('user-456');
      expect(createdSeller.kycLevel).toBe('level_2');

      // Retrieve the seller profile
      const getResponse = await app.inject({
        method: 'GET',
        url: `/sellers/${createdSeller.id}`
      });

      expect(getResponse.statusCode).toBe(200);
      const retrievedSeller = JSON.parse(getResponse.body);
      expect(retrievedSeller.id).toBe(createdSeller.id);
      expect(retrievedSeller.userId).toBe('user-456');

      // Update seller KYC level
      const updateKycResponse = await app.inject({
        method: 'POST',
        url: `/sellers/${createdSeller.id}/kyc`,
        payload: {
          kycLevel: 'level_3'
        }
      });

      expect(updateKycResponse.statusCode).toBe(200);
      const updatedSeller = JSON.parse(updateKycResponse.body);
      expect(updatedSeller.kycLevel).toBe('level_3');

      // Update seller status
      const updateStatusResponse = await app.inject({
        method: 'POST',
        url: `/sellers/${createdSeller.id}/status`,
        payload: {
          status: 'suspended'
        }
      });

      expect(updateStatusResponse.statusCode).toBe(200);
      const statusUpdatedSeller = JSON.parse(updateStatusResponse.body);
      expect(statusUpdatedSeller.status).toBe('suspended');

      // Update seller rating
      const updateRatingResponse = await app.inject({
        method: 'POST',
        url: `/sellers/${createdSeller.id}/rating`,
        payload: {
          rating: 4.8
        }
      });

      expect(updateRatingResponse.statusCode).toBe(200);
      const ratingUpdatedSeller = JSON.parse(updateRatingResponse.body);
      expect(ratingUpdatedSeller.rating).toBe(4.8);
    });
  });

  describe('Order Endpoints', () => {
    it('should create and manage orders through their lifecycle', async () => {
      // First create a seller profile and product
      await app.inject({
        method: 'POST',
        url: '/sellers',
        payload: {
          userId: 'seller-789',
          kycLevel: 'level_2',
          rating: 4.5,
          status: 'active'
        }
      });

      const productResponse = await app.inject({
        method: 'POST',
        url: '/catalog/products',
        payload: {
          name: 'Order Test Product',
          description: 'Test Description',
          mediaRefs: ['image1.jpg'],
          price: 59.99,
          inventoryCount: 20,
          aiModerationScore: 0.95,
          categoryId: 'category-789',
          sellerId: 'seller-789'
        }
      });

      expect(productResponse.statusCode).toBe(201);
      const product = JSON.parse(productResponse.body);

      // Create an order (checkout)
      const checkoutResponse = await app.inject({
        method: 'POST',
        url: '/orders/checkout',
        payload: {
          userId: 'buyer-789',
          productId: product.id,
          qty: 2,
          amount: 119.98
        }
      });

      expect(checkoutResponse.statusCode).toBe(201);
      const order = JSON.parse(checkoutResponse.body);
      expect(order.userId).toBe('buyer-789');
      expect(order.status).toBe('placed');

      // Confirm the order
      const confirmResponse = await app.inject({
        method: 'POST',
        url: `/orders/${order.id}/confirm`,
        payload: {
          paymentRef: 'payment-789'
        }
      });

      expect(confirmResponse.statusCode).toBe(200);
      const confirmedOrder = JSON.parse(confirmResponse.body);
      expect(confirmedOrder.status).toBe('confirmed');
      expect(confirmedOrder.paymentRef).toBe('payment-789');

      // Ship the order
      const shipResponse = await app.inject({
        method: 'POST',
        url: `/orders/${order.id}/ship`,
        payload: {
          deliveryRef: 'delivery-789'
        }
      });

      expect(shipResponse.statusCode).toBe(200);
      const shippedOrder = JSON.parse(shipResponse.body);
      expect(shippedOrder.status).toBe('shipped');
      expect(shippedOrder.deliveryRef).toBe('delivery-789');

      // Deliver the order
      const deliverResponse = await app.inject({
        method: 'POST',
        url: `/orders/${order.id}/deliver`
      });

      expect(deliverResponse.statusCode).toBe(200);
      const deliveredOrder = JSON.parse(deliverResponse.body);
      expect(deliveredOrder.status).toBe('delivered');

      // Retrieve the order
      const getOrderResponse = await app.inject({
        method: 'GET',
        url: `/orders/${order.id}`
      });

      expect(getOrderResponse.statusCode).toBe(200);
      const retrievedOrder = JSON.parse(getOrderResponse.body);
      expect(retrievedOrder.id).toBe(order.id);
      expect(retrievedOrder.status).toBe('delivered');

      // Get orders by user
      const getOrdersByUserResponse = await app.inject({
        method: 'GET',
        url: `/orders/user/${order.userId}`
      });

      expect(getOrdersByUserResponse.statusCode).toBe(200);
      const userOrders = JSON.parse(getOrdersByUserResponse.body);
      expect(userOrders.length).toBeGreaterThan(0);
      expect(userOrders[0].id).toBe(order.id);
    });
  });

  describe('Dispute Endpoints', () => {
    it('should create and resolve disputes', async () => {
      // First create a seller profile, product, and order
      await app.inject({
        method: 'POST',
        url: '/sellers',
        payload: {
          userId: 'seller-dispute',
          kycLevel: 'level_2',
          rating: 4.0,
          status: 'active'
        }
      });

      const productResponse = await app.inject({
        method: 'POST',
        url: '/catalog/products',
        payload: {
          name: 'Dispute Test Product',
          description: 'Test Description',
          mediaRefs: ['image1.jpg'],
          price: 79.99,
          inventoryCount: 15,
          aiModerationScore: 0.95,
          categoryId: 'category-dispute',
          sellerId: 'seller-dispute'
        }
      });

      expect(productResponse.statusCode).toBe(201);
      const product = JSON.parse(productResponse.body);

      const orderResponse = await app.inject({
        method: 'POST',
        url: '/orders/checkout',
        payload: {
          userId: 'buyer-dispute',
          productId: product.id,
          qty: 1,
          amount: 79.99
        }
      });

      expect(orderResponse.statusCode).toBe(201);
      const order = JSON.parse(orderResponse.body);

      // Confirm and ship the order
      await app.inject({
        method: 'POST',
        url: `/orders/${order.id}/confirm`,
        payload: {
          paymentRef: 'payment-dispute'
        }
      });

      await app.inject({
        method: 'POST',
        url: `/orders/${order.id}/ship`,
        payload: {
          deliveryRef: 'delivery-dispute'
        }
      });

      // Create a dispute
      const createDisputeResponse = await app.inject({
        method: 'POST',
        url: `/orders/${order.id}/dispute`,
        payload: {
          userId: 'buyer-dispute',
          type: 'quality',
          description: 'Product quality is not as described'
        }
      });

      expect(createDisputeResponse.statusCode).toBe(201);
      const dispute = JSON.parse(createDisputeResponse.body);
      expect(dispute.orderId).toBe(order.id);
      expect(dispute.type).toBe('quality');

      // Resolve the dispute
      const resolveDisputeResponse = await app.inject({
        method: 'POST',
        url: `/disputes/${dispute.id}/resolve`,
        payload: {
          resolution: 'refund'
        }
      });

      expect(resolveDisputeResponse.statusCode).toBe(200);
      const resolvedDispute = JSON.parse(resolveDisputeResponse.body);
      expect(resolvedDispute.resolution).toBe('refund');
      expect(resolvedDispute.resolvedAt).toBeDefined();

      // Retrieve the dispute
      const getDisputeResponse = await app.inject({
        method: 'GET',
        url: `/disputes/${dispute.id}`
      });

      expect(getDisputeResponse.statusCode).toBe(200);
      const retrievedDispute = JSON.parse(getDisputeResponse.body);
      expect(retrievedDispute.id).toBe(dispute.id);
      expect(retrievedDispute.resolution).toBe('refund');
    });
  });
});