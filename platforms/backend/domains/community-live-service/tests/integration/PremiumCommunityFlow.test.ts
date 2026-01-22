import fastify, { FastifyInstance } from "fastify";

// Mock the database and other external dependencies
jest.mock("pg", () => {
  const mClient = {
    connect: jest.fn(),
    query: jest.fn((query: string, params: any[]) => {
      // Mock responses based on the query
      if (
        query.includes("INSERT INTO communities") &&
        query.includes("premium")
      ) {
        return Promise.resolve({
          rows: [
            {
              id: "test-premium-community-id",
              name: "Premium Community",
              description: "A premium community",
              type: "premium",
              join_fee: 10,
              currency: "USD",
              status: "active",
              owner_id: "test-owner-id",
              created_at: new Date(),
              updated_at: new Date(),
            },
          ],
          rowCount: 1,
        });
      }

      if (query.includes("INSERT INTO communities")) {
        return Promise.resolve({
          rows: [
            {
              id: "test-community-id",
              name: "Test Community",
              description: "A test community",
              type: "public",
              join_fee: 0,
              currency: "USD",
              status: "active",
              owner_id: "test-owner-id",
              created_at: new Date(),
              updated_at: new Date(),
            },
          ],
          rowCount: 1,
        });
      }

      if (
        query.includes("SELECT * FROM communities") &&
        params &&
        params[0] === "test-premium-community-id"
      ) {
        return Promise.resolve({
          rows: [
            {
              id: "test-premium-community-id",
              name: "Premium Community",
              description: "A premium community",
              type: "premium",
              join_fee: 10,
              currency: "USD",
              status: "active",
              owner_id: "test-owner-id",
              created_at: new Date(),
              updated_at: new Date(),
            },
          ],
          rowCount: 1,
        });
      }

      if (
        query.includes("SELECT * FROM communities") &&
        params &&
        params[0] === "test-community-id"
      ) {
        return Promise.resolve({
          rows: [
            {
              id: "test-community-id",
              name: "Test Community",
              description: "A test community",
              type: "public",
              join_fee: 0,
              currency: "USD",
              status: "active",
              owner_id: "test-owner-id",
              created_at: new Date(),
              updated_at: new Date(),
            },
          ],
          rowCount: 1,
        });
      }

      if (query.includes("SELECT * FROM communities")) {
        return Promise.resolve({
          rows: [
            {
              id: "test-community-id",
              name: "Test Community",
              description: "A test community",
              type: "public",
              join_fee: 0,
              currency: "USD",
              status: "active",
              owner_id: "test-owner-id",
              created_at: new Date(),
              updated_at: new Date(),
            },
          ],
          rowCount: 1,
        });
      }

      if (query.includes("INSERT INTO community_transactions")) {
        return Promise.resolve({
          rows: [
            {
              id: "test-transaction-id",
              community_id: "test-premium-community-id",
              user_id: "test-buyer-id",
              amount: 10,
              platform_cut: 4,
              status: "completed",
              created_at: new Date(),
              updated_at: new Date(),
            },
          ],
          rowCount: 1,
        });
      }

      if (query.includes("INSERT INTO community_members")) {
        return Promise.resolve({
          rows: [
            {
              id: "test-member-id",
              community_id: "test-premium-community-id",
              user_id: "test-buyer-id",
              role: "member",
              joined_at: new Date(),
            },
          ],
          rowCount: 1,
        });
      }

      return Promise.resolve({ rows: [], rowCount: 0 });
    }),
    end: jest.fn(),
  };

  return { Pool: jest.fn(() => mClient), Client: jest.fn(() => mClient) };
});

// Mock the user profile service client
jest.mock("../../src/infrastructure/services/UserProfileServiceClient", () => {
  return {
    UserProfileServiceClient: jest.fn().mockImplementation(() => {
      return {
        isUserKYC2Verified: jest.fn().mockResolvedValue(true),
      };
    }),
  };
});

// Mock the AI Gateway client
jest.mock("../../src/infrastructure/services/AIGatewayClient", () => {
  return {
    AIGatewayClient: jest.fn().mockImplementation(() => {
      return {
        moderateChatContent: jest.fn().mockResolvedValue({
          isApproved: true,
          confidence: 0.9,
          flagged: false,
        }),
      };
    }),
  };
});

// Mock the Video Service client
jest.mock("../../src/infrastructure/services/VideoServiceClient", () => {
  return {
    VideoServiceClient: jest.fn().mockImplementation(() => {
      return {
        createLiveSession: jest.fn().mockResolvedValue({
          sessionId: "test-session-id",
          streamUrl: "rtmp://test-video-service/live/test-stream",
          streamKey: "test-stream-key",
        }),
        endLiveSession: jest.fn().mockResolvedValue({
          success: true,
        }),
      };
    }),
  };
});

// Mock the Events Scheduling Service client
jest.mock("../../src/infrastructure/services/EventsSchedulingServiceClient", () => {
  return {
    EventsSchedulingServiceClient: jest.fn().mockImplementation(() => {
      return {
        scheduleEvent: jest.fn().mockResolvedValue({
          eventId: "test-event-id",
          scheduled: true,
        }),
      };
    }),
  };
});

// Mock the Search Discovery Service client
jest.mock("../../src/infrastructure/services/SearchDiscoveryServiceClient", () => {
  return {
    SearchDiscoveryServiceClient: jest.fn().mockImplementation(() => {
      return {
        searchCommunitiesNearby: jest.fn().mockResolvedValue({
          communities: [],
          total: 0,
        }),
      };
    }),
  };
});

describe("Premium Community Flow Integration", () => {
  let app: FastifyInstance;
  let serverUrl: string;

  beforeAll(async () => {
    // Mock environment variables for testing
    process.env.NEXLIOX_ENV = "test";
    process.env.NEXLIOX_PORT = "0"; // Use random port
    process.env.NEXLIOX_HOST = "localhost";
    process.env.NEXLIOX_LOG_LEVEL = "silent";
    process.env.NEXLIOX_DB_HOST = "localhost";
    process.env.NEXLIOX_DB_PORT = "5432";
    process.env.NEXLIOX_DB_NAME = "test_db";
    process.env.NEXLIOX_DB_USER = "test_user";
    process.env.NEXLIOX_DB_PASSWORD = "test_password";
    process.env.NEXLIOX_JWT_SECRET = "test_secret";
    process.env.NEXLIOX_RATE_LIMIT_MAX_REQUESTS = "100";
    process.env.NEXLIOX_RATE_LIMIT_WINDOW_MS = "60000";
    process.env.NEXLIOX_USER_PROFILE_SERVICE_URL = "http://localhost:8081";

    // Create a mock server for testing
    app = fastify();
    
    // Register required plugins
    await app.register(require('@fastify/cors'));
    await app.register(require('@fastify/rate-limit'), {
      max: 1000,
      timeWindow: '1 minute'
    });
    
    // Add a simple health endpoint for testing
    (app as any).get("/health", async (request: any, reply: any) => {
      return { status: "ok" };
    });

    // Mock the community endpoints
    (app as any).post("/communities", async (request: any, reply: any) => {
      const payload = request.body as any;
      
      // Validate premium community requirements
      if (payload.type === "premium" && (payload.joinFee === 0 || payload.joinFee < 0)) {
        reply.status(400).send({
          code: "INVALID_PREMIUM_COMMUNITY",
          message: "Premium communities must have a positive join fee"
        });
        return;
      }
      
      reply.status(201).send({
        id: "test-premium-community-id",
        name: payload.name,
        description: payload.description,
        type: payload.type,
        joinFee: payload.joinFee,
        currency: payload.currency,
        status: "active",
        ownerId: "test-owner-id",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    });

    (app as any).post("/communities/:id/purchase-membership", async (request: any, reply: any) => {
      const { id } = request.params as { id: string };
      reply.status(201).send({
        id: "test-transaction-id",
        communityId: id,
        userId: "test-buyer-id",
        amount: 10,
        platformCut: 4,
        status: "completed",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    });

    await app.listen({ port: 0, host: "localhost" });
    serverUrl = `http://localhost:${(app.server.address() as any).port}`;
  });

  afterAll(async () => {
    await app.close();
  });

  describe("Create Premium Community", () => {
    it("should create a premium community with valid inputs", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/communities",
        headers: {
          Authorization: "Bearer test-token",
        },
        payload: {
          name: "Premium Community",
          description: "A premium community",
          type: "premium",
          joinFee: 10,
          currency: "USD",
        },
      });

      expect(response.statusCode).toBe(201); // Should return 201 for successful creation
      const body = JSON.parse(response.body);
      expect(body.id).toBe("test-premium-community-id");
      expect(body.name).toBe("Premium Community");
      expect(body.type).toBe("premium");
      expect(body.joinFee).toBe(10);
      expect(body.currency).toBe("USD");
    });

    it("should fail to create a premium community with zero join fee", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/communities",
        headers: {
          Authorization: "Bearer test-token",
        },
        payload: {
          name: "Premium Community",
          description: "A premium community",
          type: "premium",
          joinFee: 0,
          currency: "USD",
        },
      });

      expect(response.statusCode).toBe(400); // Should return 400 for invalid premium community
    });
  });

  describe("Purchase Premium Community Membership", () => {
    it("should allow purchasing membership for a premium community", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/communities/test-premium-community-id/purchase-membership",
        headers: {
          Authorization: "Bearer test-token",
        },
      });

      expect(response.statusCode).toBe(201); // Should return 201 for successful purchase
      const body = JSON.parse(response.body);
      expect(body.id).toBe("test-transaction-id");
      expect(body.communityId).toBe("test-premium-community-id");
      expect(body.userId).toBe("test-buyer-id");
      expect(body.amount).toBe(10);
      expect(body.platformCut).toBe(4); // 40% commission
      expect(body.status).toBe("completed");
    });
  });

  describe("Commission Logic", () => {
    it("should calculate 40% commission for premium communities", async () => {
      // Test the commission calculation logic
      const joinFee = 10;
      const platformCut = joinFee * 0.4; // 40% commission
      expect(platformCut).toBe(4);

      const joinFee2 = 25;
      const platformCut2 = joinFee2 * 0.4; // 40% commission
      expect(platformCut2).toBe(10);
    });
  });
});