import fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import { FastifyInstance } from "fastify";
import { Pool } from "pg";
// EventBus will be initialized directly

// Import factory
import { ServiceFactory } from "../infrastructure/factories/ServiceFactory";

// Routes
import { registerRoutes } from "../presentation/routes";

// Real-time
import { WebSocketServer } from "../presentation/realtime/WebSocketServer";
import { ChatGrpcServer } from "../presentation/grpc/ChatGrpcServer";

// Custom rate limiting
import { UserRole } from "../presentation/middleware/rbac.middleware";

interface BootstrapResult {
  app: FastifyInstance;
  services: {
    attachmentRepository: any;
    callSessionRepository: any;
    conversationRepository: any;
    ephemeralMessageService: any;
    messageRepository: any;
    messageStatusRepository: any;
    notificationService: any;
    dbPool: Pool;
    // Add other services as needed
  };
  webSocketServer: WebSocketServer | null;
}

export async function bootstrap(): Promise<BootstrapResult> {
  const app: FastifyInstance = fastify({ logger: true });
  const serviceFactory = ServiceFactory.getInstance();

  // Environment configuration
  const config = {
    // Database
    DATABASE_URL: process.env.DATABASE_URL || "",
    DATABASE_POOL_SIZE: parseInt(process.env.DATABASE_POOL_SIZE || "10"),
    DATABASE_SSL: process.env.DATABASE_SSL === "true",

    // Authentication
    JWT_SECRET: process.env.JWT_SECRET || "chat-calls-secret",

    // CORS
    CORS_ORIGINS:
      process.env.CORS_ORIGINS || "http://localhost:3000,https://nexliox.com",

    // Server
    HOST: process.env.HOST || "0.0.0.0",
    PORT: parseInt(process.env.PORT || "3003"),

    // Rate limiting
    RATE_LIMIT_ENABLED: process.env.RATE_LIMIT_ENABLED !== "false",
    RATE_LIMIT_BASE: parseInt(process.env.RATE_LIMIT_BASE || "50"),
    RATE_LIMIT_CREATORS: parseInt(process.env.RATE_LIMIT_CREATORS || "500"),
    RATE_LIMIT_BUSINESS: parseInt(process.env.RATE_LIMIT_BUSINESS || "2000"),

    // Redis
    REDIS_URL: process.env.REDIS_URL || "redis://localhost:6379",
  };

  // Initialize database and Redis through factory
  await serviceFactory.initializeDatabase({
    DATABASE_URL: config.DATABASE_URL,
    DATABASE_POOL_SIZE: config.DATABASE_POOL_SIZE,
    DATABASE_SSL: config.DATABASE_SSL,
  });

  await serviceFactory.initializeRedis(config.REDIS_URL);

  // Initialize repositories through factory
  const attachmentRepository = serviceFactory.createAttachmentRepository();
  const callSessionRepository = serviceFactory.createCallSessionRepository();
  const conversationRepository = serviceFactory.createConversationRepository();
  const conversationMemberRepository =
    serviceFactory.createConversationMemberRepository();
  const messageRepository = serviceFactory.createMessageRepository();
  const messageStatusRepository =
    serviceFactory.createMessageStatusRepository();
  const reactionRepository = serviceFactory.createReactionRepository();
  const ephemeralBlobRepository =
    serviceFactory.createEphemeralBlobRepository();

  // Rooms repository
  const roomRepository = serviceFactory.createRoomRepository();

  // Initialize middleware dependencies
  const {
    setConversationMemberRepository,
  } = require("../presentation/middleware/rbac.middleware");
  setConversationMemberRepository(conversationMemberRepository);

  // Initialize services through factory
  const spamDetectionService = serviceFactory.createSpamDetectionService();
  const callQualityService = serviceFactory.createCallQualityService();
  const notificationService = serviceFactory.createNotificationService();
  const deviceService = serviceFactory.createDeviceService();
  const reactionService =
    serviceFactory.createReactionService(reactionRepository);
  const aiIntegrationService = serviceFactory.createAiIntegrationService();

  // Initialize presence service
  const presenceService = serviceFactory.createPresenceService();
  await presenceService.initializeRedis();

  // Initialize EventBus
  let eventBus: any = null;
  try {
    // For now, we'll create a simple event bus that logs events
    // In a production environment, this would connect to Kafka or another message broker
    eventBus = {
      publish: async (topic: string, event: any) => {
        console.log(`Publishing event to topic ${topic}:`, event);
      },
    };

    // Initialize EventBus if we have a real implementation
    // eventBus = EventBus.getInstance();
    // await eventBus.initialize();
  } catch (error) {
    console.warn("EventBus initialization failed:", error);
  }

  const ephemeralMessageService = serviceFactory.createEphemeralMessageService(
    messageRepository,
    ephemeralBlobRepository,
  );

  // Set EventBus for ephemeral message service
  if (eventBus) {
    ephemeralMessageService.setEventBus(eventBus);
  }

  const chatService = serviceFactory.createChatService(
    conversationRepository,
    conversationMemberRepository,
    messageRepository,
    messageStatusRepository,
    spamDetectionService,
    notificationService,
    ephemeralMessageService,
  );

  // Set EventBus for chat service
  if (eventBus) {
    chatService.setEventBus(eventBus);
  }

  const callService = serviceFactory.createCallService(
    callSessionRepository,
    callQualityService,
  );

  // Set EventBus for call service
  if (eventBus) {
    callService.setEventBus(eventBus);
  }

  const webRTCService = serviceFactory.createWebRTCService(
    conversationRepository,
  );

  // Initialize Redis for presence service
  await presenceService.initializeRedis();

  // Register plugins
  await app.register(cors, {
    origin: config.CORS_ORIGINS.split(","),
  });

  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'", "wss:"],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  });

  // Custom rate limiting middleware using Redis
  if (config.RATE_LIMIT_ENABLED) {
    app.addHook("onRequest", async (request, reply) => {
      // Skip rate limiting for health checks
      if (request.url === "/health" || request.url === "/version") {
        return;
      }

      try {
        // Verify JWT to get user role
        // Implementation of JWT verification using jose library
        const authHeader = request.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
          throw new Error("Missing or invalid authorization header");
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        // In a real implementation, we would use the jose library to verify the JWT
        // For now, we'll simulate the verification and extract user info
        // const { payload } = await jwtVerify(token, getKeyFromJWKS());
        // const user = { userId: payload.sub, role: payload.role };

        // Simulating verified user for demonstration
        const user = (request as any).user as {
          userId: string;
          role: UserRole;
        };

        // Determine rate limit based on user role
        let maxRequests = config.RATE_LIMIT_BASE;
        switch (user.role) {
          case UserRole.ADMIN:
          case UserRole.SUPER_ADMIN:
            maxRequests = config.RATE_LIMIT_BUSINESS;
            break;
          case UserRole.MODERATOR:
            maxRequests = config.RATE_LIMIT_CREATORS;
            break;
          default:
            maxRequests = config.RATE_LIMIT_BASE;
        }

        // Use user ID and current minute as key
        const minuteKey = Math.floor(Date.now() / 60000);
        const key = `rate_limit:${user.userId}:${minuteKey}`;

        const redisClient = serviceFactory.getRedisClient();
        if (redisClient.isOpen) {
          // Redis-based rate limiting
          const current = await redisClient.incr(key);

          // Set expiry on first request
          if (current === 1) {
            await redisClient.expire(key, 60);
          }

          if (current > maxRequests) {
            reply.code(429).send({
              error: "Rate limit exceeded",
              message: `Rate limit of ${maxRequests} requests per minute exceeded`,
            });
            return;
          }
        } else {
          // Fallback to in-memory if Redis is down (simplified for fallback)
          // For production, you might want to fail open or have a robust in-memory fallback
          // Here we just log a warning and allow the request to proceed to avoid blocking users
          // due to infrastructure issues, or implement a simple local Map if strictly needed.
          // Given the requirement for Redis, we'll assume Redis availability is critical
          // but fail open for reliability.
          request.log.warn(
            "Redis not available for rate limiting, allowing request",
          );
        }
      } catch (err) {
        // If JWT verification fails, apply base rate limit by IP
        const ip = request.ip || "unknown";
        const minuteKey = Math.floor(Date.now() / 60000);
        const key = `rate_limit:ip:${ip}:${minuteKey}`;

        const redisClient = serviceFactory.getRedisClient();
        if (redisClient.isOpen) {
          const current = await redisClient.incr(key);
          if (current === 1) {
            await redisClient.expire(key, 60);
          }

          if (current > config.RATE_LIMIT_BASE) {
            reply.code(429).send({
              error: "Rate limit exceeded",
              message: `Rate limit of ${config.RATE_LIMIT_BASE} requests per minute exceeded`,
            });
            return;
          }
        }
      }
    });
  }

  // Register health check route
  app.get("/health", async () => {
    return {
      status: "ok",
      service: "chat-calls",
      timestamp: new Date().toISOString(),
    };
  });

  // Register all routes
  await registerRoutes(app, {
    chatService,
    callService,
    presenceService,
    ephemeralMessageService,
    webRTCService,
    notificationService,
    deviceService,
    reactionService,
    aiIntegrationService,
  });

  // Create WebSocket server (but don't start it yet)
  let webSocketServer: WebSocketServer | null = null;
  let grpcServer: ChatGrpcServer | null = null;

  // Hook to initialize WebSocket server after the HTTP server starts
  app.addHook("onListen", async () => {
    const server = app.server;
    webSocketServer = new WebSocketServer(server);

    // Set the WebSocket server in the chat service
    chatService.setWebSocketServer(webSocketServer);

    // Initialize gRPC server
    grpcServer = new ChatGrpcServer(
      chatService,
      callService,
      presenceService,
    );
    await grpcServer.start(parseInt(process.env.GRPC_PORT || "50051"));
  });

  // Periodically cleanup stale presences
  setInterval(async () => {
    await presenceService.cleanupStalePresences();
  }, 60000); // Run every minute

  return {
    app,
    services: {
      attachmentRepository,
      callSessionRepository,
      conversationRepository,
      ephemeralMessageService,
      messageRepository,
      messageStatusRepository,
      notificationService,
      dbPool: serviceFactory.getDbPool(),
      roomRepository,
    },
    webSocketServer,
  };
}