import fastify from "fastify";
import fastifyRateLimit from "@fastify/rate-limit";
import fastifyCors from "@fastify/cors";
import { Pool } from "pg";
import { validateEnv } from "../config/env-schema";
import { registerRoutes } from "../presentation/routes";
import { errorHandler } from "../presentation/middleware/errorHandler";
import {
  metricsMiddleware,
  getMetrics,
} from "../presentation/middleware/metrics";
import { JobScheduler } from "../background-jobs/JobScheduler";
import { CommunityServiceImpl } from "../application/services/CommunityServiceImpl";
import { PostgresCommunityRepository } from "../infrastructure/repositories/PostgresCommunityRepository";
import { UserProfileServiceClient } from "../infrastructure/services/UserProfileServiceClient";
import { AIGatewayClient } from "../infrastructure/services/AIGatewayClient";
import { VideoServiceClient } from "../infrastructure/services/VideoServiceClient";
import { PaymentsServiceClient } from "../infrastructure/services/PaymentsServiceClient";
import { initializeTracing } from "../infrastructure/observability/otel";

export async function startServer() {
  // Validate environment variables
  const config = validateEnv();

  // Initialize OpenTelemetry tracing
  initializeTracing();

  // Create database connection pool
  const db = new Pool({
    host: config.NEXLIOX_DB_HOST,
    port: config.NEXLIOX_DB_PORT,
    database: config.NEXLIOX_DB_NAME,
    user: config.NEXLIOX_DB_USER,
    password: config.NEXLIOX_DB_PASSWORD,
    ssl: config.NEXLIOX_DB_SSL ? { rejectUnauthorized: false } : false,
  });

  // Create Fastify server
  const app = fastify({
    logger: {
      level: config.NEXLIOX_LOG_LEVEL,
      transport:
        config.NEXLIOX_LOG_FORMAT === "json"
          ? undefined
          : {
              target: "pino-pretty",
            },
    },
  });

  // Initialize services
  const communityRepository = new PostgresCommunityRepository(db);
  const userProfileServiceClient = new UserProfileServiceClient(config);
  const aiGatewayClient = new AIGatewayClient(config);
  const videoServiceClient = new VideoServiceClient(config);
  const paymentsServiceClient = new PaymentsServiceClient(config);
  const communityService = new CommunityServiceImpl(communityRepository);
  communityService.setUserProfileServiceClient(userProfileServiceClient);
  communityService.setAIGatewayClient(aiGatewayClient);
  communityService.setVideoServiceClient(videoServiceClient);
  communityService.setPaymentsServiceClient(paymentsServiceClient);

  // Initialize job scheduler
  const jobScheduler = new JobScheduler(communityService);
  jobScheduler.setVideoServiceClient(videoServiceClient);
  jobScheduler.start();

  // Register CORS
  await app.register(fastifyCors, {
    origin: process.env.NEXLIOX_CORS_ORIGIN?.split(",") || "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  });

  // Register rate limiting
  await app.register(fastifyRateLimit, {
    max: config.NEXLIOX_RATE_LIMIT_MAX_REQUESTS,
    timeWindow: config.NEXLIOX_RATE_LIMIT_WINDOW_MS,
  });

  // Register security headers
  app.addHook("onSend", async (request, reply, payload) => {
    reply.headers({
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "X-XSS-Protection": "1; mode=block",
      "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none';",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
    });
    return payload;
  });

  // Register metrics middleware
  app.addHook("onRequest", metricsMiddleware());

  // Register error handler
  app.setErrorHandler(errorHandler);

  // Register routes
  await registerRoutes(app, db, userProfileServiceClient);

  // Health check endpoint
  app.get("/health", async () => {
    return { status: "ok", timestamp: new Date().toISOString() };
  });

  // Metrics endpoint
  app.get("/metrics", async () => {
    return getMetrics();
  });

  // Graceful shutdown
  const shutdown = async () => {
    console.log("Shutting down server...");
    jobScheduler.stop();
    await app.close();
    await db.end();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  // Start server
  try {
    await app.listen({
      port: config.NEXLIOX_PORT,
      host: config.NEXLIOX_HOST,
    });
    console.log(
      `Community & Live Service listening on ${config.NEXLIOX_HOST}:${config.NEXLIOX_PORT}`,
    );
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}
