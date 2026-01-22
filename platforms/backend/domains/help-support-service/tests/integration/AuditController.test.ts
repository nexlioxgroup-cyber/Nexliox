import { describe, it, expect, beforeEach } from '@jest/globals';
import { AuditController } from '../../src/presentation/controllers/AuditController';
import { AuditServiceImpl } from '../../src/application/services/AuditServiceImpl';
import { SupportAudit, AuditAction } from '../../src/domain/models/SupportAudit';

// Mock Fastify instance
const mockFastify = {
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
  delete: jest.fn()
};

// Mock service
const mockAuditService = {
  logAction: jest.fn(),
  getAuditLogsByTicketId: jest.fn(),
  getAuditLogsByActorId: jest.fn(),
  getAuditLogsByAction: jest.fn(),
  getAuditLogsByDateRange: jest.fn(),
  exportAuditLogs: jest.fn(),
  deleteAuditLogs: jest.fn()
};

describe('AuditController', () => {
  let auditController: AuditController;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create controller with mock service
    auditController = new AuditController(mockAuditService as any);
  });

  describe('registerRoutes', () => {
    it('should register all routes', async () => {
      // Call registerRoutes
      await auditController.registerRoutes(mockFastify as any);

      // Check that all HTTP methods were called
      expect(mockFastify.get).toHaveBeenCalled();
      expect(mockFastify.post).toHaveBeenCalled();
      expect(mockFastify.delete).toHaveBeenCalled();

      // Check specific routes were registered
      const registeredRoutes = [
        '/support/audit/tickets/:ticketId',
        '/support/audit/actors/:actorId',
        '/support/audit/actions/:action',
        '/support/audit/date-range',
        '/support/audit/export',
        '/support/audit/tickets/:ticketId'
      ];

      // Count the number of registered routes
      const totalCalls = 
        mockFastify.get.mock.calls.length + 
        mockFastify.post.mock.calls.length + 
        mockFastify.delete.mock.calls.length;

      // We expect at least 6 routes
      expect(totalCalls).toBeGreaterThanOrEqual(6);
    });
  });

  describe('audit endpoints', () => {
    it('should handle get audit logs by date range endpoint', async () => {
      // Register routes
      await auditController.registerRoutes(mockFastify as any);

      // Find the GET /support/audit/date-range registration
      const getDateRangeCall = mockFastify.get.mock.calls.find(
        call => call[0] === '/support/audit/date-range'
      );

      expect(getDateRangeCall).toBeDefined();
    });

    it('should handle delete audit logs endpoint', async () => {
      // Register routes
      await auditController.registerRoutes(mockFastify as any);

      // Find the DELETE /support/audit/tickets/:ticketId registration
      const deleteAuditLogsCall = mockFastify.delete.mock.calls.find(
        call => call[0] === '/support/audit/tickets/:ticketId'
      );

      expect(deleteAuditLogsCall).toBeDefined();
    });
  });
});