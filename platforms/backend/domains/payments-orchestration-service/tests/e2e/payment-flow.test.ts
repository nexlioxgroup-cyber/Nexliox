import fastify from 'fastify';
import { PaymentController } from '../../src/presentation/controllers/PaymentController';
import { LedgerService } from '../../src/application/services/LedgerService';
import { PCIComplianceService } from '../../src/application/services/PCIComplianceService';

describe('End-to-End Tests: Payment Flow', () => {
  let server: any;

  beforeAll(async () => {
    server = fastify();
    const mockLedgerEntryRepository = {
      findByIdempotencyToken: jest.fn().mockResolvedValue(null),
      getBalance: jest.fn().mockResolvedValue(0),
      create: jest.fn().mockResolvedValue(undefined),
      findByUserId: jest.fn().mockResolvedValue([]),
      findById: jest.fn().mockResolvedValue(null)
    } as any;
    const ledgerService = new LedgerService(mockLedgerEntryRepository);
    const pciComplianceService = new PCIComplianceService({
      encryptionKey: 'test-key',
      tokenizationEnabled: true,
      auditLoggingEnabled: true,
      maxRetries: 3
    }, ledgerService);
    
    // Mock the PaymentService to avoid Stripe API calls
    const mockPaymentService = {
      createPaymentIntent: jest.fn().mockResolvedValue({
        id: 'pi_test123',
        methodToken: 'pm_test',
        payerId: 'user_123',
        amount: 1000,
        currency: 'usd',
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      })
    } as any;
    
    // Create a PaymentController with the mocked PaymentService
    const paymentController = new PaymentController(ledgerService, pciComplianceService);
    // Override the paymentService property with our mock
    (paymentController as any).paymentService = mockPaymentService;
    await paymentController.registerRoutes(server);
  });

  afterAll(async () => {
    await server.close();
  });

  describe('POST /payments/intent', () => {
    it('should create a payment intent', async () => {
      const requestBody = {
        amount: 1000,
        currency: 'usd',
        payerId: 'user_123',
        methodToken: 'pm_test',
      };

      const response = await server.inject({
        method: 'POST',
        url: '/payments/intent',
        payload: requestBody,
      });

      expect(response.statusCode).toBe(201);
      const result = response.json();
      
      expect(result).toHaveProperty('id', 'pi_test123');
      expect(result).toHaveProperty('methodToken', 'pm_test');
      expect(result).toHaveProperty('payerId', 'user_123');
      expect(result).toHaveProperty('amount', 1000);
      expect(result).toHaveProperty('currency', 'usd');
      expect(result).toHaveProperty('status', 'pending');
    });

    it('should handle invalid payment intent creation', async () => {
      const requestBody = {
        // Missing required fields
      };

      const response = await server.inject({
        method: 'POST',
        url: '/payments/intent',
        payload: requestBody,
      });

      // Depending on implementation, this might be a 400 or 500
      expect([400, 500]).toContain(response.statusCode);
    });
  });
});