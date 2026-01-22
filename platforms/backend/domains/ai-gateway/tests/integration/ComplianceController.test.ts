import fastify from "fastify";
import { ComplianceController } from "../../src/presentation/controllers/ComplianceController";
import { DsrComplianceService } from "../../src/application/compliance/DsrComplianceService";

describe("ComplianceController", () => {
  describe("registerRoutes", () => {
    it("should register all compliance routes", async () => {
      const server = fastify();
      
      // Create mock repositories for DsrComplianceService
      const mockAiRequestRepository = {
        findByUserId: jest.fn().mockResolvedValue([]),
        deleteByUserId: jest.fn().mockResolvedValue(undefined)
      };
      
      const mockExportRequestRepository = {
        create: jest.fn().mockResolvedValue({ id: 'export-123', status: 'pending' }),
        findByUserId: jest.fn().mockResolvedValue(null),
        updateStatus: jest.fn().mockResolvedValue(undefined)
      };
      
      const mockDeletionRequestRepository = {
        create: jest.fn().mockResolvedValue({ id: 'deletion-123', status: 'pending' }),
        findByUserId: jest.fn().mockResolvedValue(null),
        updateStatus: jest.fn().mockResolvedValue(undefined)
      };
      
      const mockAnonymizationRequestRepository = {
        create: jest.fn().mockResolvedValue({ id: 'anonymization-123', status: 'pending' }),
        findByUserId: jest.fn().mockResolvedValue(null),
        updateStatus: jest.fn().mockResolvedValue(undefined)
      };
      
      const dsrService = new DsrComplianceService(
        mockAiRequestRepository as any,
        mockExportRequestRepository as any,
        mockDeletionRequestRepository as any,
        mockAnonymizationRequestRepository as any
      );
      
      const controller = new ComplianceController(dsrService);
      
      await controller.registerRoutes(server);
      
      expect(controller).toBeDefined();
      expect(typeof controller.registerRoutes).toBe('function');
    });
  });
  
  describe("Compliance Endpoints", () => {
    let server: any;
    let controller: ComplianceController;
    let dsrService: DsrComplianceService;
    
    beforeEach(async () => {
      server = fastify();
      
      // Create mock repositories for DsrComplianceService
      const mockAiRequestRepository = {
        findByUserId: jest.fn().mockResolvedValue([]),
        deleteByUserId: jest.fn().mockResolvedValue(undefined),
        save: jest.fn().mockResolvedValue(undefined),
        findAllByStatus: jest.fn().mockResolvedValue([])
      };
      
      const mockExportRequestRepository = {
        create: jest.fn().mockResolvedValue({ id: 'export-123', status: 'pending' }),
        findByUserId: jest.fn().mockResolvedValue(null),
        updateStatus: jest.fn().mockResolvedValue(undefined),
        save: jest.fn().mockResolvedValue(undefined),
        findById: jest.fn().mockResolvedValue(null)
      };
      
      const mockDeletionRequestRepository = {
        create: jest.fn().mockResolvedValue({ id: 'deletion-123', status: 'pending' }),
        findByUserId: jest.fn().mockResolvedValue(null),
        updateStatus: jest.fn().mockResolvedValue(undefined),
        save: jest.fn().mockResolvedValue(undefined),
        findById: jest.fn().mockResolvedValue(null)
      };
      
      const mockAnonymizationRequestRepository = {
        create: jest.fn().mockResolvedValue({ id: 'anonymization-123', status: 'pending' }),
        findByUserId: jest.fn().mockResolvedValue(null),
        updateStatus: jest.fn().mockResolvedValue(undefined),
        save: jest.fn().mockResolvedValue(undefined),
        findById: jest.fn().mockResolvedValue(null)
      };
      
      dsrService = new DsrComplianceService(
        mockAiRequestRepository as any,
        mockExportRequestRepository as any,
        mockDeletionRequestRepository as any,
        mockAnonymizationRequestRepository as any
      );
      
      controller = new ComplianceController(dsrService);
      await controller.registerRoutes(server);
    });
    
    it("should handle GET /compliance/dsr/export endpoint", async () => {
      // Test successful export
      const response = await server.inject({
        method: 'GET',
        url: '/compliance/dsr/export?userId=user-123'
      });
      
      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveProperty('status', 'success');
    });
    
    it("should handle POST /compliance/dsr/delete endpoint", async () => {
      // Test successful deletion
      const response = await server.inject({
        method: 'POST',
        url: '/compliance/dsr/delete',
        payload: {
          userId: 'user-123'
        }
      });
      
      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveProperty('status', 'success');
      expect(response.json()).toHaveProperty('message', 'User data deleted successfully');
    });
    
    it("should handle POST /compliance/dsr/anonymize endpoint", async () => {
      // Test successful anonymization
      const response = await server.inject({
        method: 'POST',
        url: '/compliance/dsr/anonymize',
        payload: {
          userId: 'user-123'
        }
      });
      
      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveProperty('status', 'success');
      expect(response.json()).toHaveProperty('message', 'User data anonymized successfully');
    });
    
    it("should handle GET /compliance/dsr/exists endpoint", async () => {
      // Test checking user data existence
      const response = await server.inject({
        method: 'GET',
        url: '/compliance/dsr/exists?userId=user-123'
      });
      
      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveProperty('status', 'success');
      expect(response.json()).toHaveProperty('exists');
    });
    
    it("should handle validation errors for missing userId", async () => {
      // Test export without userId
      const exportResponse = await server.inject({
        method: 'GET',
        url: '/compliance/dsr/export'
      });
      
      expect(exportResponse.statusCode).toBe(400);
      
      // Test delete without userId
      const deleteResponse = await server.inject({
        method: 'POST',
        url: '/compliance/dsr/delete',
        payload: {}
      });
      
      expect(deleteResponse.statusCode).toBe(400);
      
      // Test anonymize without userId
      const anonymizeResponse = await server.inject({
        method: 'POST',
        url: '/compliance/dsr/anonymize',
        payload: {}
      });
      
      expect(anonymizeResponse.statusCode).toBe(400);
    });
  });
});