import fastify, {
  FastifyInstance,
  FastifyRequest,
  FastifyReply,
} from "fastify";

let server: FastifyInstance;
import fastifyCors from "@fastify/cors";
import { CreatorController } from "./presentation/controllers/CreatorController";
import { VisionDeskController } from "./presentation/controllers/VisionDeskController";
import { ProLinkController } from "./presentation/controllers/ProLinkController";
import { PixoraController } from "./presentation/controllers/PixoraController";
// Import service implementations
import { CreatorServiceImpl } from "./application/services/CreatorServiceImpl";
import { ScheduleServiceImpl } from "./application/services/ScheduleServiceImpl";
import { PayoutServiceImpl } from "./application/services/PayoutServiceImpl";
import { AnalyticsServiceImpl } from "./application/services/AnalyticsServiceImpl";
// Import repository implementations
import { CreatorRepositoryImpl } from "./infrastructure/repositories/CreatorRepositoryImpl";
import { ScheduleRepositoryImpl } from "./infrastructure/repositories/ScheduleRepositoryImpl";
import { PayoutRequestRepositoryImpl } from "./infrastructure/repositories/PayoutRequestRepositoryImpl";
import { CreatorEventRepositoryImpl } from "./infrastructure/repositories/CreatorEventRepositoryImpl";
// Import security components
import { JWTService } from "./infrastructure/security/JWTService";
import { RBACService, Role } from "./infrastructure/security/RBACService";
import { RateLimitService } from "./infrastructure/security/RateLimitService";
// Import observability components
import {
  httpRequestDuration,
  httpRequestsTotal,
} from "./infrastructure/observability/metrics";
import { loadConfig } from "./config/app-config";

async function main() {
  server = fastify({ logger: true });

  // Load configuration
  const config = loadConfig();

  // Register CORS plugin
  await server.register(fastifyCors, {
    origin: config.corsOrigin?.split(",") || [
      "https://studio.nexliox.com",
      "https://app.nexliox.com",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "Accept",
      "Origin",
    ],
    exposedHeaders: ["X-Request-ID"],
    maxAge: 86400, // 24 hours
  });

  // Initialize security services
  const jwtSecret = process.env[config.jwt.secretRef] || "default-secret-key";
  const jwtService = new JWTService(jwtSecret);
  const rbacService = new RBACService();
  const rateLimitService = new RateLimitService({
    windowMs: 60000, // 1 minute
    maxRequests: 100, // 100 requests per minute
    keyPrefix: "rate-limit",
  });

  // Apply rate limiting globally
  server.addHook("onRequest", rateLimitService.rateLimit());

  // Add request tracking middleware for observability
  server.addHook("onRequest", async (request, reply) => {
    // Record the start time for duration metrics
    (request as any).startTime = Date.now();

    // Increment request counter
    httpRequestsTotal.inc({
      method: request.method,
      route: request.routerPath || request.url,
      status_code: reply.statusCode,
    });

    return;
  });

  server.addHook("onResponse", async (request, reply) => {
    // Calculate request duration
    const startTime = (request as any).startTime;
    if (startTime) {
      const duration = (Date.now() - startTime) / 1000; // Convert to seconds

      // Record request duration
      httpRequestDuration.observe(
        {
          method: request.method,
          route: request.routerPath || request.url,
          status_code: reply.statusCode,
        },
        duration,
      );
    }

    return;
  });

  // Initialize repositories
  const creatorRepository = new CreatorRepositoryImpl();
  const scheduleRepository = new ScheduleRepositoryImpl();
  const payoutRequestRepository = new PayoutRequestRepositoryImpl();
  const creatorEventRepository = new CreatorEventRepositoryImpl();

  // Initialize services
  const creatorService = new CreatorServiceImpl(creatorRepository);
  const scheduleService = new ScheduleServiceImpl(scheduleRepository);
  const payoutService = new PayoutServiceImpl(payoutRequestRepository);
  const analyticsService = new AnalyticsServiceImpl(creatorEventRepository);

  // Initialize controllers
  const creatorController = new CreatorController(
    creatorService,
    scheduleService,
    payoutService,
    analyticsService,
  );
  
  const visionDeskController = new VisionDeskController(
    analyticsService,
    creatorService,
  );
  
  const proLinkController = new ProLinkController(
    analyticsService,
    creatorService,
  );
  
  const pixoraController = new PixoraController(
    analyticsService,
    creatorService,
  );

  // Register routes
  server.get(
    "/health",
    async (request: FastifyRequest, reply: FastifyReply) => {
      return { status: "ok" };
    },
  );

  // Creator routes with authentication and authorization
  server.get(
    "/creator/:id/dashboard",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("analytics", "read"),
      ],
    },
    creatorController.getCreatorDashboard.bind(creatorController),
  );

  server.get(
    "/creator/:id/analytics",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("analytics", "read"),
      ],
    },
    creatorController.getCreatorAnalytics.bind(creatorController),
  );

  server.post(
    "/creator",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorize(Role.ADMIN),
      ],
    },
    creatorController.createCreator.bind(creatorController),
  );

  server.get(
    "/creator/:id",
    {
      preHandler: [jwtService.authenticate()],
    },
    creatorController.getCreator.bind(creatorController),
  );

  // Schedule routes with authentication
  server.post(
    "/creator/:id/schedule",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("schedule", "create"),
      ],
    },
    creatorController.createSchedule.bind(creatorController),
  );

  server.post(
    "/creator/:id/claim",
    {
      preHandler: [jwtService.authenticate()],
    },
    creatorController.claimContent.bind(creatorController),
  );

  // Payout routes with authentication
  server.get(
    "/creator/:id/payouts",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("payouts", "read"),
      ],
    },
    creatorController.getPayouts.bind(creatorController),
  );

  server.post(
    "/creator/:id/payouts",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("payouts", "create"),
      ],
    },
    creatorController.initiatePayout.bind(creatorController),
  );

  // VisionDesk analytics routes with authentication
  server.get(
    "/creator/:id/visiondesk/analytics",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("analytics", "read"),
      ],
    },
    visionDeskController.getVisionDeskAnalytics.bind(visionDeskController),
  );

  server.post(
    "/creator/:id/visiondesk/views",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("analytics", "create"),
      ],
    },
    visionDeskController.recordView.bind(visionDeskController),
  );

  server.post(
    "/creator/:id/visiondesk/engagement",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("analytics", "create"),
      ],
    },
    visionDeskController.recordEngagement.bind(visionDeskController),
  );

  // ProLink analytics and coin routes with authentication
  server.get(
    "/creator/:id/prolink/analytics",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("analytics", "read"),
      ],
    },
    proLinkController.getProLinkAnalytics.bind(proLinkController),
  );

  server.get(
    "/creator/:id/prolink/coins",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("coins", "read"),
      ],
    },
    proLinkController.getCreatorCoins.bind(proLinkController),
  );

  server.post(
    "/creator/:id/prolink/coins/add",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("coins", "create"),
      ],
    },
    proLinkController.addCreatorCoins.bind(proLinkController),
  );

  server.post(
    "/creator/:id/prolink/coins/spend",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("coins", "update"),
      ],
    },
    proLinkController.spendCreatorCoins.bind(proLinkController),
  );

  server.post(
    "/creator/:id/prolink/quests",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("quests", "create"),
      ],
    },
    proLinkController.completeProQuest.bind(proLinkController),
  );

  server.post(
    "/creator/:id/prolink/rewards",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("rewards", "create"),
      ],
    },
    proLinkController.claimReward.bind(proLinkController),
  );

  // Pixora analytics and feature routes with authentication
  server.get(
    "/creator/:id/pixora/analytics",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("analytics", "read"),
      ],
    },
    pixoraController.getPixoraAnalytics.bind(pixoraController),
  );

  server.get(
    "/creator/:id/pixora/features",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("features", "read"),
      ],
    },
    pixoraController.getUnlockedFeatures.bind(pixoraController),
  );

  server.post(
    "/creator/:id/pixora/features/unlock",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("features", "create"),
      ],
    },
    pixoraController.unlockFeature.bind(pixoraController),
  );

  server.post(
    "/creator/:id/pixora/skill-rooms/purchase",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("skill-rooms", "create"),
      ],
    },
    pixoraController.recordSkillRoomPurchase.bind(pixoraController),
  );

  server.post(
    "/creator/:id/pixora/skill-rooms/event",
    {
      preHandler: [
        jwtService.authenticate(),
        rbacService.authorizeResource("skill-rooms", "create"),
      ],
    },
    pixoraController.recordSkillRoomEvent.bind(pixoraController),
  );

  server.listen(
    { port: config.port, host: "0.0.0.0" },
    (err: Error | null, address: string) => {
      if (err) {
        server.log.error(err);
        process.exit(1);
      }
      server.log.info(
        `Creator Studio & Analytics Service listening at ${address}`,
      );
    },
  );

  return server;
}

main().catch((err) => {
  console.error("Failed to start Creator Studio & Analytics Service:", err);
  process.exit(1);
});

export { main, server };
