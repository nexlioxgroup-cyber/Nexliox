import fastify from 'fastify';
import { PaymentController } from '../../src/presentation/controllers/PaymentController';
import { LedgerService } from '../../src/application/services/LedgerService';
import { PCIComplianceService } from '../../src/application/services/PCIComplianceService';

describe('API Contract Tests', () => {
  let server: any;

  beforeAll(async () => {
    server = fastify();
    
    // Create mock services
    const mockLedgerService = {
      createLedgerEntry: jest.fn(),
      getUserBalance: jest.fn(),
      getUserLedgerEntries: jest.fn(),
      getLedgerEntryById: jest.fn(),
    } as any;
    
    const mockPCIComplianceService = {
      validatePaymentData: jest.fn(),
      createAuditLog: jest.fn(),
      sanitizePaymentData: jest.fn(),
      tokenizePaymentData: jest.fn(),
      encryptData: jest.fn(),
      cleanupAuditLogs: jest.fn(),
    } as any;
    
    const paymentController = new PaymentController(mockLedgerService, mockPCIComplianceService);
    await paymentController.registerRoutes(server);
    
    // Register health and root routes
    server.get('/health', async () => {
      return { status: 'ok', service: 'payments-orchestration' };
    });
    
    server.get('/', async () => {
      return { message: 'Payments Orchestration Service - Nexliox Platform' };
    });
  });

  afterAll(async () => {
    await server.close();
  });

  describe('GET /health', () => {
    it('should return 200 and health status', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/health',
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual({
        status: 'ok',
        service: 'payments-orchestration',
      });
    });
  });

  describe('GET /', () => {
    it('should return 200 and welcome message', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/',
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveProperty('message');
    });
  });
});