import fastify from "fastify";
import cors from "@fastify/cors";
import { validateEnv } from "../config/env-schema";
import { DraftController } from "../presentation/controllers/DraftController";
import { TemplateController } from "../presentation/controllers/TemplateController";
import { AssetController } from "../presentation/controllers/AssetController";
import { ContentController } from "../presentation/controllers/ContentController";
import { DraftServiceImpl } from "../application/services/DraftService";
import { TemplateServiceImpl } from "../application/services/TemplateService";
import { AssetServiceImpl } from "../application/services/AssetService";
import { ContentService } from "../application/services/ContentService";
import { DraftRepositoryImpl } from "../infrastructure/repositories/DraftRepositoryImpl";
import { TemplateRepositoryImpl } from "../infrastructure/repositories/TemplateRepositoryImpl";
import { AssetRepositoryImpl } from "../infrastructure/repositories/AssetRepositoryImpl";
import { ContentRepository } from "../repositories/ContentRepository";
import { CollaborativeContentRepository } from "../repositories/CollaborativeContentRepository";
import { pool } from "../infrastructure/database/connection";
import { authenticate, authorize } from "../infrastructure/middleware/auth";
import { rateLimit } from "../infrastructure/middleware/rate-limit";
import {
  httpRequestCounter,
  httpRequestDuration,
} from "../infrastructure/telemetry/metrics";
import { handleErrorResponse } from "../infrastructure/errors/errorHandler";
import { HealthService } from "../application/services/HealthService";

// Load and validate environment variables
const env = validateEnv();

// Create Fastify server instance
export const server = fastify({
  logger: {
    level: env.NEXLIOX_CONTENT_CREATION_LOG_LEVEL,
    transport:
      env.NEXLIOX_CONTENT_CREATION_LOG_FORMAT === "json"
        ? undefined
        : {
            target: "pino-pretty",
            options: {
              colorize: true,
              translateTime: "SYS:HH:MM:ss",
              ignore: "pid,hostname",
            },
          },
  },
});

// Register CORS
server.register(cors, {
  origin: env.NEXLIOX_CONTENT_CREATION_CORS_ORIGIN?.split(",") || [
    "https://app.nexliox.com",
    "https://studio.nexliox.com",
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

// Apply rate limiting to all routes
server.addHook("onRequest", rateLimit);

// Add request tracking middleware
server.addHook("onRequest", async (request, reply) => {
  // Record the start time
  (request as any).startTime = Date.now();

  // Increment request counter
  httpRequestCounter.add(1, {
    method: request.method,
    url: request.url,
  });

  return;
});

server.addHook("onResponse", async (request, reply) => {
  // Calculate request duration
  const startTime = (request as any).startTime;
  if (startTime) {
    const duration = (Date.now() - startTime) / 1000; // Convert to seconds

    // Record request duration
    httpRequestDuration.record(duration, {
      method: request.method,
      url: request.url,
      status_code: reply.statusCode,
    });
  }

  return;
});

// Initialize repositories
const draftRepository = new DraftRepositoryImpl();
const templateRepository = new TemplateRepositoryImpl();
const assetRepository = new AssetRepositoryImpl();
const contentRepository = new ContentRepository();
const collaborativeContentRepository = new CollaborativeContentRepository();

// Initialize services
const draftService = new DraftServiceImpl(draftRepository);
const templateService = new TemplateServiceImpl(templateRepository);
const assetService = new AssetServiceImpl(assetRepository);
const contentService = new ContentService(contentRepository, collaborativeContentRepository);

// Initialize controllers
const draftController = new DraftController(draftService);
const templateController = new TemplateController(templateService);
const assetController = new AssetController(assetService);
const contentController = new ContentController(contentService);

// Initialize health service
const healthService = new HealthService();

// Register routes
server.get("/health", async () => {
  return {
    status: "ok",
    service: "content-creation-service",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  };
});

// Register controller routes
draftController.registerRoutes(server);
templateController.registerRoutes(server);
assetController.registerRoutes(server);
contentController.registerRoutes(server);

// Error handling
server.setErrorHandler((error, request, reply) => {
  handleErrorResponse(error, request, reply);
});

// Start server
export async function start() {
  try {
    const port = parseInt(env.NEXLIOX_CONTENT_CREATION_PORT, 10);
    const host = env.NEXLIOX_CONTENT_CREATION_HOST;

    await server.listen({ port, host });
    server.log.info(`Content Creation Service listening on ${host}:${port}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}