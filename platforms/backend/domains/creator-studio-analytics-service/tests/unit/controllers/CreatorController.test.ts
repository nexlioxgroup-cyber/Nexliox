import { CreatorController } from "../../../src/presentation/controllers/CreatorController";
import { CreatorServiceImpl } from "../../../src/application/services/CreatorServiceImpl";
import { CreatorTier, KYCStatus } from "../../../src/domain/models/Creator";
import { ScheduleServiceImpl } from "../../../src/application/services/ScheduleServiceImpl";
import { PayoutServiceImpl } from "../../../src/application/services/PayoutServiceImpl";
import { AnalyticsServiceImpl } from "../../../src/application/services/AnalyticsServiceImpl";
import { EventType } from "../../../src/domain/models/CreatorEvent";
import { CreatorEvent } from "../../../src/domain/models/CreatorEvent";

// Mock Fastify request and reply objects
const mockRequest = (params: any = {}, body: any = {}, query: any = {}) => ({
  params,
  body,
  query,
  server: {
    log: {
      error: jest.fn(),
    },
  },
  headers: {
    authorization: 'Bearer test-token', // Add a mock token for auth
  },
});

const mockReply = () => {
  const reply = {
    status: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
  };
  return reply;
};

describe("CreatorController", () => {
  let creatorController: CreatorController;
  let mockCreatorService: jest.Mocked<CreatorServiceImpl>;
  let mockScheduleService: jest.Mocked<ScheduleServiceImpl>;
  let mockPayoutService: jest.Mocked<PayoutServiceImpl>;
  let mockAnalyticsService: jest.Mocked<AnalyticsServiceImpl>;

  beforeEach(() => {
    mockCreatorService = {
      getCreator: jest.fn(),
      getCreatorByUserId: jest.fn(),
      createCreator: jest.fn(),
      updateCreatorTier: jest.fn(),
      updateCreatorKYCStatus: jest.fn(),
      deleteCreator: jest.fn(),
    } as any;

    mockScheduleService = {
      createSchedule: jest.fn(),
      getSchedulesByCreator: jest.fn(),
      updateScheduleStatus: jest.fn(),
    } as any;

    mockPayoutService = {
      createPayoutRequest: jest.fn(),
      getPayoutRequestsByCreator: jest.fn(),
      updatePayoutStatus: jest.fn(),
    } as any;

    mockAnalyticsService = {
      getCreatorDashboard: jest.fn(),
      getCreatorAnalytics: jest.fn(),
      logCreatorEvent: jest.fn(),
    } as any;

    creatorController = new CreatorController(
      mockCreatorService,
      mockScheduleService,
      mockPayoutService,
      mockAnalyticsService
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getCreator", () => {
    it("should return a creator when found", async () => {
      const mockCreator = {
        id: "1",
        userId: "user1",
        tier: CreatorTier.STANDARD,
        kycStatus: KYCStatus.VERIFIED,
        payoutRef: "",
        coins: 0,
        unlockedFeatures: [],
        settings: {},
        analyticsSettings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCreatorService.getCreator.mockResolvedValue(mockCreator);
      const request = mockRequest({ id: "1" });
      const reply = mockReply();

      await creatorController.getCreator(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(200);
      expect(reply.send).toHaveBeenCalledWith(mockCreator);
    });

    it("should return 404 when creator not found", async () => {
      mockCreatorService.getCreator.mockResolvedValue(null);
      const request = mockRequest({ id: "1" });
      const reply = mockReply();

      await creatorController.getCreator(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(404);
      expect(reply.send).toHaveBeenCalledWith({ error: "Creator not found" });
    });

    it("should return 400 for invalid params", async () => {
      const request = mockRequest({ id: "" }); // Invalid ID
      const reply = mockReply();

      await creatorController.getCreator(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(400);
    });

    it("should return 503 when service is temporarily unavailable", async () => {
      mockCreatorService.getCreator.mockRejectedValue(new Error("Database connection error"));
      const request = mockRequest({ id: "1" });
      const reply = mockReply();

      await creatorController.getCreator(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(503);
      expect(reply.send).toHaveBeenCalledWith({
        error: "Service temporarily unavailable",
        message: "Unable to retrieve creator data at this time"
      });
    });
  });

  describe("createCreator", () => {
    it("should create a new creator", async () => {
      const mockCreator = {
        id: "1",
        userId: "user1",
        tier: CreatorTier.STANDARD,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        payoutRef: "",
        coins: 0,
        unlockedFeatures: [],
        settings: {},
        analyticsSettings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCreatorService.createCreator.mockResolvedValue(mockCreator);
      const request = mockRequest({}, {
        userId: "user1",
        tier: "standard",
        kycStatus: "not_submitted"
      });
      const reply = mockReply();

      await creatorController.createCreator(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(201);
      expect(reply.send).toHaveBeenCalledWith(mockCreator);
    });

    it("should return 400 for invalid body", async () => {
      const request = mockRequest({}, {
        userId: "user1",
        tier: "invalid-tier", // Invalid tier
        kycStatus: "not_submitted"
      });
      const reply = mockReply();

      await creatorController.createCreator(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(400);
    });

    it("should return 503 when service is temporarily unavailable", async () => {
      mockCreatorService.createCreator.mockRejectedValue(new Error("Failed to create creator: Database error"));
      const request = mockRequest({}, {
        userId: "user1",
        tier: "standard",
        kycStatus: "not_submitted"
      });
      const reply = mockReply();

      await creatorController.createCreator(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(503);
      expect(reply.send).toHaveBeenCalledWith({
        error: "Service temporarily unavailable",
        message: "Unable to create creator at this time"
      });
    });

    it("should return 500 for unexpected errors", async () => {
      mockCreatorService.createCreator.mockRejectedValue(new Error("Unexpected error"));
      const request = mockRequest({}, {
        userId: "user1",
        tier: "standard",
        kycStatus: "not_submitted"
      });
      const reply = mockReply();

      await creatorController.createCreator(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(500);
      expect(reply.send).toHaveBeenCalledWith({
        error: "Internal server error",
        message: "An unexpected error occurred while creating the creator"
      });
    });
  });

  describe("getCreatorDashboard", () => {
    it("should return creator dashboard data", async () => {
      const mockDashboard = {
        creatorId: "1",
        totalViews: 1000,
        totalLikes: 500,
        totalShares: 100,
      };

      mockAnalyticsService.getCreatorDashboard.mockResolvedValue(mockDashboard);
      const request = mockRequest({ id: "1" });
      const reply = mockReply();

      await creatorController.getCreatorDashboard(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(200);
      expect(reply.send).toHaveBeenCalledWith(mockDashboard);
    });

    it("should return 400 for invalid params", async () => {
      const request = mockRequest({ id: "" }); // Invalid ID
      const reply = mockReply();

      await creatorController.getCreatorDashboard(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(400);
    });

    it("should return 503 when service is temporarily unavailable", async () => {
      mockAnalyticsService.getCreatorDashboard.mockRejectedValue(new Error("Database connection error"));
      const request = mockRequest({ id: "1" });
      const reply = mockReply();

      await creatorController.getCreatorDashboard(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(503);
      expect(reply.send).toHaveBeenCalledWith({
        error: "Service temporarily unavailable",
        message: "Unable to retrieve dashboard data at this time"
      });
    });
  });

  describe("getCreatorAnalytics", () => {
    it("should return creator analytics data", async () => {
      const mockAnalytics = {
        creatorId: "1",
        metric: "views",
        data: [100, 200, 300],
      };

      mockAnalyticsService.getCreatorAnalytics.mockResolvedValue(mockAnalytics);
      const request = mockRequest({}, {}, {
        creatorId: "1",
        metric: "views",
        range: "7d"
      });
      const reply = mockReply();

      await creatorController.getCreatorAnalytics(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(200);
      expect(reply.send).toHaveBeenCalledWith(mockAnalytics);
    });

    it("should return 400 for invalid query", async () => {
      const request = mockRequest({}, {}, {
        creatorId: "", // Invalid creatorId
        metric: "views",
        range: "7d"
      });
      const reply = mockReply();

      await creatorController.getCreatorAnalytics(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(400);
    });

    it("should return 503 when service is temporarily unavailable", async () => {
      mockAnalyticsService.getCreatorAnalytics.mockRejectedValue(new Error("Database connection error"));
      const request = mockRequest({}, {}, {
        creatorId: "1",
        metric: "views",
        range: "7d"
      });
      const reply = mockReply();

      await creatorController.getCreatorAnalytics(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(503);
      expect(reply.send).toHaveBeenCalledWith({
        error: "Service temporarily unavailable",
        message: "Unable to retrieve analytics data at this time"
      });
    });
  });

  describe("claimContent", () => {
    it("should claim content successfully", async () => {
      // Mock the logCreatorEvent to resolve with a proper CreatorEvent object
      const mockEvent: CreatorEvent = {
        id: "event1",
        creatorId: "1",
        eventType: EventType.CONTENT_CLAIMED,
        metricValues: { claimedAt: new Date().toISOString() },
        timestamp: new Date(),
      };
      
      mockAnalyticsService.logCreatorEvent.mockResolvedValue(mockEvent);
      const request = mockRequest({ id: "1" });
      const reply = mockReply();

      await creatorController.claimContent(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(200);
      expect(reply.send).toHaveBeenCalledWith({ message: "Content claimed successfully" });
      expect(mockAnalyticsService.logCreatorEvent).toHaveBeenCalledWith(
        "1",
        EventType.CONTENT_CLAIMED,
        { claimedAt: expect.any(String) }
      );
    });

    it("should return 400 for invalid params", async () => {
      const request = mockRequest({ id: "" }); // Invalid ID
      const reply = mockReply();

      await creatorController.claimContent(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(400);
    });

    it("should return 503 when service is temporarily unavailable", async () => {
      mockAnalyticsService.logCreatorEvent.mockRejectedValue(new Error("Database connection error"));
      const request = mockRequest({ id: "1" });
      const reply = mockReply();

      await creatorController.claimContent(request as any, reply as any);

      expect(reply.status).toHaveBeenCalledWith(503);
      expect(reply.send).toHaveBeenCalledWith({
        error: "Service temporarily unavailable",
        message: "Unable to claim content at this time"
      });
    });
  });
});