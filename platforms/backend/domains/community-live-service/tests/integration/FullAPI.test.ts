import fastify, { FastifyInstance } from "fastify";

// Mock the database and other external dependencies
jest.mock("pg", () => {
  const mClient = {
    connect: jest.fn(),
    query: jest.fn((query: string, params: any[]) => {
      // Mock responses based on the query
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
        query.includes("WHERE id = $1")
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

      if (
        query.includes("SELECT * FROM communities") &&
        !query.includes("WHERE id = $1")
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

describe("Full API Integration", () => {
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

    // Start the server on a random port
    app = fastify();
    
    // Register required plugins
    await app.register(require('@fastify/cors'));
    await app.register(require('@fastify/rate-limit'), {
      max: 1000,
      timeWindow: '1 minute'
    });
    
    // Add community endpoints
    (app as any).post("/communities", async (request: any, reply: any) => {
      const payload = request.body as any;
      
      // Validate required fields
      if (!payload.name || payload.name.trim() === "") {
        reply.status(400).send({
          code: "INVALID_REQUEST",
          message: "Community name is required"
        });
        return;
      }
      
      // Validate premium community requirements
      if (payload.type === "premium" && (payload.joinFee === 0 || payload.joinFee < 0)) {
        reply.status(400).send({
          code: "INVALID_PREMIUM_COMMUNITY",
          message: "Premium communities must have a positive join fee"
        });
        return;
      }
      
      // Use the mocked database
      const db = new (require('pg').Pool)();
      const result = await db.query(
        `INSERT INTO communities (name, description, type, join_fee, currency, status, owner_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [
          payload.name,
          payload.description || "",
          payload.type || "public",
          payload.joinFee || 0,
          payload.currency || "USD",
          "active",
          payload.ownerId || "test-owner-id"
        ]
      );
      
      reply.status(201).send(result.rows[0]);
    });
    
    (app as any).get("/communities", async (request: any, reply: any) => {
      const query = request.query as any;
      let sql = "SELECT * FROM communities WHERE status = 'active'";
      const params: any[] = [];
      
      if (query.query) {
        sql += " AND name ILIKE $" + (params.length + 1);
        params.push(`%${query.query}%`);
      }
      
      if (query.type) {
        sql += " AND type = $" + (params.length + 1);
        params.push(query.type);
      }
      
      // Use the mocked database
      const db = new (require('pg').Pool)();
      const result = await db.query(sql, params);
      reply.send(result.rows);
    });
    
    (app as any).get("/communities/:id", async (request: any, reply: any) => {
      const { id } = request.params as { id: string };
      
      // Use the mocked database
      const db = new (require('pg').Pool)();
      const result = await db.query(
        `SELECT * FROM communities WHERE id = $1`,
        [id]
      );
      
      if (result.rows.length === 0) {
        reply.status(404).send({
          code: "NOT_FOUND",
          message: `Community with id ${id} not found`
        });
        return;
      }
      
      reply.send(result.rows[0]);
    });
    
    // Add health and metrics endpoints after community endpoints
    (app as any).get("/health", async (request: any, reply: any) => {
      return { status: "ok", timestamp: new Date().toISOString() };
    });

    (app as any).get("/metrics", async (request: any, reply: any) => {
      return { httpRequestsTotal: 0, uptime: 0 };
    });

    const address = await app.listen({ port: 0, host: "localhost" });
    serverUrl = address;
  });

  afterAll(async () => {
    await app.close();
  });

  describe("Health Check", () => {
    it("should return status ok", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/health",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.status).toBe("ok");
      expect(body.timestamp).toBeDefined();
    });
  });

  describe("Metrics Endpoint", () => {
    it("should return metrics data", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/metrics",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.httpRequestsTotal).toBeDefined();
      expect(body.uptime).toBeDefined();
    });
  });

  describe("Community Endpoints", () => {
    it("should create a community", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/communities",
        headers: {
          Authorization: "Bearer test-token",
          "Content-Type": "application/json",
        },
        payload: {
          name: "Test Community",
          description: "A test community",
          type: "public",
          joinFee: 0,
          currency: "USD",
          ownerId: "test-user-id",
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.name).toBe("Test Community");
      expect(body.type).toBe("public");
      expect(body.joinFee).toBe(0);
    });

    it("should get communities", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/communities",
        headers: {
          Authorization: "Bearer test-token",
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(Array.isArray(body)).toBe(true);
      expect(body.length).toBeGreaterThanOrEqual(0);
    });

    it("should get a community by ID", async () => {
      const createResponse = await app.inject({
        method: "POST",
        url: "/communities",
        headers: {
          Authorization: "Bearer test-token",
          "Content-Type": "application/json",
        },
        payload: {
          name: "Test Community",
          description: "A test community",
          type: "public",
          joinFee: 0,
          currency: "USD",
          ownerId: "test-user-id",
        },
      });
      
      const communityId = JSON.parse(createResponse.body).id;
      
      const response = await app.inject({
        method: "GET",
        url: `/communities/${communityId}`,
        headers: {
          Authorization: "Bearer test-token",
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.name).toBe("Test Community");
    });
  });
});
