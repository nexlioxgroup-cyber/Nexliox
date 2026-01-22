import fastify, { FastifyInstance } from 'fastify';
import { PayoutController } from '../../src/presentation/controllers/PayoutController';
import { PayoutService } from '../../src/application/services/PayoutService';
import { PayoutRepository } from '../../src/domain/repositories/PayoutRepository';
import { KycService } from '../../src/application/services/KycService';

describe('PayoutController', () => {
  let server: FastifyInstance;
  let payoutController: PayoutController;
  let payoutService: PayoutService;
  let mockPayoutRepository: jest.Mocked<PayoutRepository>;
  let mockKycService: jest.Mocked<KycService>;

  beforeAll(() => {
    server = fastify();
  });

  beforeEach(() => {
    // Create mock repository
    mockPayoutRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      findByStatus: jest.fn(),
      deleteById: jest.fn(),
    } as any;

    // Create mock KYC service
    mockKycService = {
      verifyUserKyc: jest.fn(),
      isKycExpired: jest.fn(),
    } as any;

    payoutService = new PayoutService(mockPayoutRepository, mockKycService);
    payoutController = new PayoutController(payoutService);
  });

  describe('registerRoutes', () => {
    it('should register all payout routes', async () => {
      await payoutController.registerRoutes(server);
      
      // Get all routes
      const routes = server.printRoutes();
      
      // Check that the expected routes are registered
      expect(routes).toContain('initiate (POST)');
      expect(routes).toContain('create (POST)');
      expect(routes).toContain('process (POST)');
      expect(routes).toContain('omplete (POST)');
      expect(routes).toContain('fail (POST)');
      expect(routes).toContain('ancel (POST)');
      expect(routes).toContain(':id (GET, HEAD)');
      expect(routes).toContain(':userId (GET, HEAD)');
    });
  });

  describe('initiatePayout', () => {
    it('should initiate a payout with risk level', async () => {
      // Create a new server instance for each test to avoid route conflicts
      const testServer = fastify();
      const testPayoutService = new PayoutService(mockPayoutRepository, mockKycService);
      const testPayoutController = new PayoutController(testPayoutService);
      
      await testPayoutController.registerRoutes(testServer);
      
      const payoutData = {
        userId: 'user_123',
        amount: 1000,
        currency: 'usd',
        riskLevel: 'high'
      };

      mockPayoutRepository.save.mockResolvedValue();
      mockKycService.verifyUserKyc.mockResolvedValue({
        isVerified: true,
        level: 'basic',
        verificationDate: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      });

      const response = await testServer.inject({
        method: 'POST',
        url: '/payouts/initiate',
        payload: payoutData,
      });

      expect(response.statusCode).toBe(201);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.userId).toBe('user_123');
      expect(responseBody.amount).toBe(1000);
      expect(responseBody.riskLevel).toBe('high');
      
      await testServer.close();
    });
  });

  describe('createPayout', () => {
    it('should create a payout with risk level', async () => {
      // Create a new server instance for each test to avoid route conflicts
      const testServer = fastify();
      const testPayoutService = new PayoutService(mockPayoutRepository, mockKycService);
      const testPayoutController = new PayoutController(testPayoutService);
      
      await testPayoutController.registerRoutes(testServer);
      
      const payoutData = {
        userId: 'user_123',
        payoutRef: 'payout_ref_123',
        amount: 1000,
        currency: 'usd',
        scheduledAt: new Date().toISOString(),
        riskLevel: 'high'
      };

      mockPayoutRepository.save.mockResolvedValue();
      mockKycService.verifyUserKyc.mockResolvedValue({
        isVerified: true,
        level: 'basic',
        verificationDate: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      });

      const response = await testServer.inject({
        method: 'POST',
        url: '/payouts/create',
        payload: payoutData,
      });

      expect(response.statusCode).toBe(201);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.userId).toBe('user_123');
      expect(responseBody.amount).toBe(1000);
      expect(responseBody.riskLevel).toBe('high');
      
      await testServer.close();
    });
  });
});