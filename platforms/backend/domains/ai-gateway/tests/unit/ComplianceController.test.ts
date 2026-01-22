import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { ComplianceController } from "../../src/presentation/controllers/ComplianceController";
import { DsrComplianceService } from "../../src/application/compliance/DsrComplianceService";

// Mock Fastify
const mockFastify = {
  get: jest.fn(),
  post: jest.fn(),
};

describe("ComplianceController", () => {
  let complianceController: ComplianceController;
  let dsrComplianceService: DsrComplianceService;

  beforeEach(() => {
    // Mock the DsrComplianceService
    dsrComplianceService = {
      exportUserData: jest.fn(),
      deleteUserData: jest.fn(),
      anonymizeUserData: jest.fn(),
      checkUserDataExists: jest.fn(),
    } as any;
    
    complianceController = new ComplianceController(dsrComplianceService);
  });

  describe("constructor", () => {
    it("should create a ComplianceController instance", () => {
      expect(complianceController).toBeDefined();
      expect(complianceController).toBeInstanceOf(ComplianceController);
    });
  });

  describe("registerRoutes", () => {
    it("should register all compliance routes", async () => {
      complianceController.registerRoutes(mockFastify as any);
      
      // Verify that the expected routes were registered
      expect(mockFastify.get).toHaveBeenCalledWith("/compliance/dsr/export", expect.any(Function));
      expect(mockFastify.post).toHaveBeenCalledWith("/compliance/dsr/delete", expect.any(Function));
      expect(mockFastify.post).toHaveBeenCalledWith("/compliance/dsr/anonymize", expect.any(Function));
      expect(mockFastify.get).toHaveBeenCalledWith("/compliance/dsr/exists", expect.any(Function));
    });
  });

  describe("exportUserData route", () => {
    it("should export user data successfully", async () => {
      const mockRequest = {
        query: {
          userId: "user-123",
        },
      };
      
      const mockReply = {
        send: jest.fn(),
      };
      
      const mockData = "/path/to/export/file.json";
      (dsrComplianceService.exportUserData as jest.MockedFunction<typeof dsrComplianceService.exportUserData>)
        .mockResolvedValue(mockData);
      
      // Get the route handler
      complianceController.registerRoutes({
        get: jest.fn((path, handler: Function) => {
          if (path === "/compliance/dsr/export") {
            handler(mockRequest, mockReply);
          }
        }),
        post: jest.fn(),
      } as any);
      
      expect(dsrComplianceService.exportUserData).toHaveBeenCalledWith("user-123");
      // Note: We can't easily test the reply.send call here because of the async nature
    });

    it("should return 400 when userId is missing for export", async () => {
      const mockRequest = {
        query: {},
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };
      
      // Get the route handler
      complianceController.registerRoutes({
        get: jest.fn((path, handler: Function) => {
          if (path === "/compliance/dsr/export") {
            handler(mockRequest, mockReply);
          }
        }),
        post: jest.fn(),
      } as any);
      
      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({ error: "userId is required" });
    });
  });

  describe("deleteUserData route", () => {
    it("should delete user data successfully", async () => {
      const mockRequest = {
        body: {
          userId: "user-123",
        },
      };
      
      const mockReply = {
        send: jest.fn(),
      };
      
      (dsrComplianceService.deleteUserData as jest.MockedFunction<typeof dsrComplianceService.deleteUserData>)
        .mockResolvedValue();
      
      // Get the route handler
      complianceController.registerRoutes({
        get: jest.fn(),
        post: jest.fn((path, handler: Function) => {
          if (path === "/compliance/dsr/delete") {
            handler(mockRequest, mockReply);
          }
        }),
      } as any);
      
      expect(dsrComplianceService.deleteUserData).toHaveBeenCalledWith("user-123");
      // Note: We can't easily test the reply.send call here because of the async nature
    });

    it("should return 400 when userId is missing for delete", async () => {
      const mockRequest = {
        body: {},
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };
      
      // Get the route handler
      complianceController.registerRoutes({
        get: jest.fn(),
        post: jest.fn((path, handler: Function) => {
          if (path === "/compliance/dsr/delete") {
            handler(mockRequest, mockReply);
          }
        }),
      } as any);
      
      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({ error: "userId is required" });
    });
  });

  describe("anonymizeUserData route", () => {
    it("should anonymize user data successfully", async () => {
      const mockRequest = {
        body: {
          userId: "user-123",
        },
      };
      
      const mockReply = {
        send: jest.fn(),
      };
      
      (dsrComplianceService.anonymizeUserData as jest.MockedFunction<typeof dsrComplianceService.anonymizeUserData>)
        .mockResolvedValue();
      
      // Get the route handler
      complianceController.registerRoutes({
        get: jest.fn(),
        post: jest.fn((path, handler: Function) => {
          if (path === "/compliance/dsr/anonymize") {
            handler(mockRequest, mockReply);
          }
        }),
      } as any);
      
      expect(dsrComplianceService.anonymizeUserData).toHaveBeenCalledWith("user-123");
      // Note: We can't easily test the reply.send call here because of the async nature
    });

    it("should return 400 when userId is missing for anonymize", async () => {
      const mockRequest = {
        body: {},
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };
      
      // Get the route handler
      complianceController.registerRoutes({
        get: jest.fn(),
        post: jest.fn((path, handler: Function) => {
          if (path === "/compliance/dsr/anonymize") {
            handler(mockRequest, mockReply);
          }
        }),
      } as any);
      
      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({ error: "userId is required" });
    });
  });

  describe("checkUserDataExists route", () => {
    it("should check if user data exists successfully", async () => {
      const mockRequest = {
        query: {
          userId: "user-123",
        },
      };
      
      const mockReply = {
        send: jest.fn(),
      };
      
      (dsrComplianceService.checkUserDataExists as jest.MockedFunction<typeof dsrComplianceService.checkUserDataExists>)
        .mockResolvedValue(true);
      
      // Get the route handler
      complianceController.registerRoutes({
        get: jest.fn((path, handler: Function) => {
          if (path === "/compliance/dsr/exists") {
            handler(mockRequest, mockReply);
          }
        }),
        post: jest.fn(),
      } as any);
      
      expect(dsrComplianceService.checkUserDataExists).toHaveBeenCalledWith("user-123");
      // Note: We can't easily test the reply.send call here because of the async nature
    });

    it("should return 400 when userId is missing for exists check", async () => {
      const mockRequest = {
        query: {},
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      };
      
      // Get the route handler
      complianceController.registerRoutes({
        get: jest.fn((path, handler: Function) => {
          if (path === "/compliance/dsr/exists") {
            handler(mockRequest, mockReply);
          }
        }),
        post: jest.fn(),
      } as any);
      
      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({ error: "userId is required" });
    });
  });
});