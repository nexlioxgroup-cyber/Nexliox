import fastify from 'fastify';
import { PaymentController } from '../../src/presentation/controllers/PaymentController';
import { LedgerService } from '../../src/application/services/LedgerService';
import { PCIComplianceService } from '../../src/application/services/PCIComplianceService';

describe('PaymentController', () => {
  describe('registerRoutes', () => {
    it('should register all payment routes', async () => {
      const server = fastify();
      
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
      
      const controller = new PaymentController(mockLedgerService, mockPCIComplianceService);
      
      await controller.registerRoutes(server);
      
      // Get all routes
      const routes = server.printRoutes();
      
      // Check that the expected routes are registered
      expect(routes).toContain('intent (POST)');
      expect(routes).toContain('capture (POST)');
      expect(routes).toContain('refund (POST)');
      expect(routes).toContain('ledger (GET, HEAD)');
      expect(routes).toContain('/reconcile (POST)');
    });
  });
});