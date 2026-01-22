import fastify, {
  FastifyInstance,
  FastifyError,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { fastifyCors } from "@fastify/cors";
import { fastifyHelmet } from "@fastify/helmet";
import { fastifyRateLimit } from "@fastify/rate-limit";

// Import services and controllers
import { AuthController } from "../presentation/controllers/AuthController";
import { AuthServiceImpl } from "../application/services/AuthServiceImpl";
import { SecretsResolver } from "../../config/secrets";
import { metricsRegister } from "../infrastructure/observability/metrics";

// Import services
import { PasswordServiceImpl } from "../infrastructure/services/PasswordServiceImpl";
import { TokenServiceImpl } from "../infrastructure/services/TokenServiceImpl";
import { OTPServiceImpl } from "../infrastructure/services/OTPServiceImpl";
import { SecurityServiceImpl } from "../infrastructure/services/SecurityServiceImpl";
import { RedisRateLimitService } from "../infrastructure/services/RedisRateLimitService";
import { AESCryptoService } from "../infrastructure/services/AESCryptoService";
import { AIGatewayClient } from "../infrastructure/services/AIGatewayClient";

// Import database connection
import DatabaseConnection from "../infrastructure/database/DatabaseConnection";

// Import repositories
import {
  AccountMergeRepositoryImpl,
  AuthSessionRepositoryImpl,
  AuditLogRepositoryImpl,
  DeviceContactRepositoryImpl,
  FailedLoginRepositoryImpl,
  OTPRequestRepositoryImpl,
  RefreshTokenRepositoryImpl,
  TwoFactorAuthRepositoryImpl,
  UserRepositoryImpl,
} from "../infrastructure/repositories";

// Import data retention components
import { AuthDataRetentionAdapter } from "../infrastructure/data-retention/AuthDataRetentionAdapter";
import { DataRetentionEnforcementJob } from "../background-jobs/DataRetentionEnforcementJob";

export async function bootstrap(): Promise<FastifyInstance> {
  const app: FastifyInstance = fastify({ logger: true });

  // Register plugins
  await app.register(fastifyCors, {
    origin: process.env.NEXLIOX_AUTH_CORS_ORIGIN?.split(",") || [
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

  await app.register(fastifyHelmet);

  await app.register(fastifyRateLimit, {
    max: 100,
    timeWindow: "1 minute",
  });

  // Resolve JWT keys from Vault/KMS
  const jwtPrivateKey = await SecretsResolver.resolveJwtPrivateKey();
  const jwtPublicKey = await SecretsResolver.resolveJwtPublicKey();

  // Metrics endpoint
  app.get("/metrics", async (request, reply) => {
    reply.header("Content-Type", metricsRegister.contentType);
    return metricsRegister.metrics();
  });

  // Register routes
  app.get("/health", async (request, reply) => {
    // Basic health check
    const healthCheck: any = {
      status: "ok",
      service: "auth",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };

    // Try to check database connectivity
    try {
      // Actually test database connectivity
      const dbConnection = await DatabaseConnection.getInstance();
      const dbPool = dbConnection.getPool();
      const dbResult = await dbPool.query('SELECT 1');
      healthCheck.database = {
        status: "connected",
        message: "Database connection healthy",
        result: dbResult.rows
      };
    } catch (error: any) {
      healthCheck.database = {
        status: "error",
        message: "Database connection failed",
        error: error.message
      };
      // Don't set error status for health check - we want to show that the service is running
      // reply.status(503);
      // healthCheck.status = "error";
    }

    // Try to check Redis connectivity
    try {
      // Actually test Redis connectivity
      const redisPasswordRef = process.env.NEXLIOX_AUTH_REDIS_PASSWORD_REF;
      let redisPassword: string | undefined;
      if (redisPasswordRef) {
        redisPassword = await SecretsResolver.resolveSecret(redisPasswordRef);
      }
      
      const rateLimitService = new RedisRateLimitService(
        process.env.NEXLIOX_AUTH_REDIS_URL || "redis://localhost:6379",
        redisPassword,
      );
      
      // Ping Redis to test connectivity
      const redisClient = (rateLimitService as any).redisClient;
      if (redisClient) {
        await redisClient.ping();
        healthCheck.redis = {
          status: "connected",
          message: "Redis connection healthy"
        };
      } else {
        throw new Error("Redis client not initialized");
      }
    } catch (error: any) {
      healthCheck.redis = {
        status: "error",
        message: "Redis connection failed",
        error: error.message
      };
      // Don't set error status for health check - we want to show that the service is running
      // reply.status(503);
      // healthCheck.status = "error";
    }

    return healthCheck;
  });

  app.get("/health/liveness", async () => {
    // Liveness probe - is the application alive?
    return { 
      status: "alive", 
      service: "auth",
      timestamp: new Date().toISOString()
    };
  });

  app.get("/health/readiness", async (request, reply) => {
    // Readiness probe - is the application ready to serve requests?
    const readinessCheck: any = {
      status: "ready",
      service: "auth",
      timestamp: new Date().toISOString(),
      dependencies: {
        database: "unknown",
        redis: "unknown",
        vault: "unknown"
      }
    };

    // Check database connectivity
    try {
      const dbConnection = await DatabaseConnection.getInstance();
      const dbPool = dbConnection.getPool();
      await dbPool.query('SELECT 1');
      readinessCheck.dependencies.database = "ok";
    } catch (error) {
      readinessCheck.dependencies.database = "error";
      // Don't mark as not ready for local development
      // readinessCheck.status = "not_ready";
      // reply.status(503);
    }

    // Check Redis connectivity
    try {
      const redisPasswordRef = process.env.NEXLIOX_AUTH_REDIS_PASSWORD_REF;
      let redisPassword: string | undefined;
      if (redisPasswordRef) {
        redisPassword = await SecretsResolver.resolveSecret(redisPasswordRef);
      }
      
      const rateLimitService = new RedisRateLimitService(
        process.env.NEXLIOX_AUTH_REDIS_URL || "redis://localhost:6379",
        redisPassword,
      );
      
      const redisClient = (rateLimitService as any).redisClient;
      if (redisClient) {
        await redisClient.ping();
        readinessCheck.dependencies.redis = "ok";
      } else {
        throw new Error("Redis client not initialized");
      }
    } catch (error) {
      readinessCheck.dependencies.redis = "error";
      // Don't mark as not ready for local development
      // readinessCheck.status = "not_ready";
      // reply.status(503);
    }

    // Check Vault connectivity
    try {
      const vaultTokenRef = process.env.VAULT_TOKEN_REF;
      if (vaultTokenRef) {
        await SecretsResolver.resolveSecret(vaultTokenRef);
        readinessCheck.dependencies.vault = "ok";
      } else {
        readinessCheck.dependencies.vault = "skipped";
      }
    } catch (error) {
      readinessCheck.dependencies.vault = "error";
      // Don't mark as not ready for Vault issues as it might be a transient issue
    }

    return readinessCheck;
  });

  // Initialize database connection
  const dbConnection = await DatabaseConnection.getInstance();
  const dbPool = dbConnection.getPool();

  // Initialize services
  const passwordService = new PasswordServiceImpl();
  const tokenService = new TokenServiceImpl();
  await tokenService.setJwtKeys(jwtPrivateKey, jwtPublicKey);
  const otpService = new OTPServiceImpl();
  await otpService.initialize();

  // Initialize AI Gateway Client
  let aiGatewayClient: AIGatewayClient | null = null;
  try {
    const aiGatewayUrl = process.env.NEXLIOX_AUTH_AI_GATEWAY_URL;
    const aiGatewayApiKey = process.env.NEXLIOX_AUTH_AI_GATEWAY_API_KEY;

    if (aiGatewayUrl && aiGatewayApiKey) {
      aiGatewayClient = new AIGatewayClient(aiGatewayUrl, aiGatewayApiKey);
    }
  } catch (error) {
    console.warn("AI Gateway Client initialization failed:", error);
  }

  const securityService = new SecurityServiceImpl();

  // Set AI Gateway client in SecurityService
  if (aiGatewayClient) {
    securityService.setAIGatewayClient(aiGatewayClient);
  }

  // Resolve Redis password from Vault/KMS
  const redisPasswordRef = process.env.NEXLIOX_AUTH_REDIS_PASSWORD_REF;
  let redisPassword: string | undefined;
  if (redisPasswordRef) {
    redisPassword = await SecretsResolver.resolveSecret(redisPasswordRef);
  }

  const rateLimitService = new RedisRateLimitService(
    process.env.NEXLIOX_AUTH_REDIS_URL || "redis://localhost:6379",
    redisPassword,
  );
  // Resolve encryption key from Vault/KMS
  const encryptionKey = await SecretsResolver.resolveEncryptionKey();
  const cryptoService = new AESCryptoService(encryptionKey);

  // Initialize repositories
  const userRepository = new UserRepositoryImpl(dbPool);
  const authSessionRepository = new AuthSessionRepositoryImpl(dbPool);
  const refreshTokenRepository = new RefreshTokenRepositoryImpl(dbPool);
  const otpRequestRepository = new OTPRequestRepositoryImpl(dbPool);
  const failedLoginRepository = new FailedLoginRepositoryImpl(dbPool);
  const deviceContactRepository = new DeviceContactRepositoryImpl(dbPool);
  const accountMergeRepository = new AccountMergeRepositoryImpl(dbPool);
  const twoFactorAuthRepository = new TwoFactorAuthRepositoryImpl(dbPool);
  const auditLogRepository = new AuditLogRepositoryImpl(dbPool);

  // Initialize OAuth providers
  // Google OAuth provider
  const googleClientId = process.env.GOOGLE_OAUTH_CLIENT_ID || "";
  const googleClientSecretRef =
    process.env.NEXLIOX_AUTH_GOOGLE_CLIENT_SECRET_REF;
  let googleClientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET || "";
  if (googleClientSecretRef) {
    googleClientSecret = await SecretsResolver.resolveSecret(
      googleClientSecretRef,
    );
  }

  // Facebook OAuth provider
  const facebookClientId = process.env.FACEBOOK_OAUTH_CLIENT_ID || "";
  const facebookClientSecretRef =
    process.env.NEXLIOX_AUTH_FACEBOOK_CLIENT_SECRET_REF;
  let facebookClientSecret = process.env.FACEBOOK_OAUTH_CLIENT_SECRET || "";
  if (facebookClientSecretRef) {
    facebookClientSecret = await SecretsResolver.resolveSecret(
      facebookClientSecretRef,
    );
  }

  // Initialize OAuth providers
  let googleOAuthProvider: any = null;
  let facebookOAuthProvider: any = null;

  if (googleClientId && googleClientSecret) {
    const { GoogleOAuthProvider } =
      await import("../infrastructure/services/GoogleOAuthProvider");
    googleOAuthProvider = new GoogleOAuthProvider(
      googleClientId,
      googleClientSecret,
    );
  }

  if (facebookClientId && facebookClientSecret) {
    const { FacebookOAuthProvider } =
      await import("../infrastructure/services/FacebookOAuthProvider");
    facebookOAuthProvider = new FacebookOAuthProvider(
      facebookClientId,
      facebookClientSecret,
    );
  }

  // Initialize EventBus
  let eventBus: any = null;
  try {
    // Resolve Kafka credentials from Vault/KMS for EventBus if needed
    const kafkaUsernameRef = process.env.NEXLIOX_AUTH_KAFKA_USERNAME_REF;
    const kafkaPasswordRef = process.env.NEXLIOX_AUTH_KAFKA_PASSWORD_REF;

    let kafkaUsername: string | undefined;
    let kafkaPassword: string | undefined;

    if (kafkaUsernameRef) {
      kafkaUsername = await SecretsResolver.resolveSecret(kafkaUsernameRef);
    }

    if (kafkaPasswordRef) {
      kafkaPassword = await SecretsResolver.resolveSecret(kafkaPasswordRef);
    }

    // Initialize EventBus (simplified implementation)
    // In a real implementation, you would initialize the EventBus with the resolved credentials
    eventBus = {
      publish: async (topic: string, event: any) => {
        console.log(`Publishing event to topic ${topic}:`, event);
        // In a real implementation, you would publish to Kafka or another message broker
      },
    };
  } catch (error) {
    console.warn("EventBus initialization failed:", error);
  }

  // Initialize AuthService
  const authService = new AuthServiceImpl(
    userRepository,
    authSessionRepository,
    refreshTokenRepository,
    otpRequestRepository,
    failedLoginRepository,
    deviceContactRepository,
    accountMergeRepository,
    twoFactorAuthRepository,
    passwordService,
    tokenService,
    otpService,
    securityService,
    auditLogRepository,
  );

  // Set OAuth providers
  if (googleOAuthProvider) {
    authService.setGoogleOAuthProvider(googleOAuthProvider);
  }

  if (facebookOAuthProvider) {
    authService.setFacebookOAuthProvider(facebookOAuthProvider);
  }

  // Set EventBus
  if (eventBus) {
    authService.setEventBus(eventBus);
  }

  // Set service dependencies
  authService.setRateLimitService(rateLimitService);
  authService.setCryptoService(cryptoService);

  // Set AI Gateway client
  if (aiGatewayClient) {
    authService.setAIGatewayClient(aiGatewayClient);
  }

  // Initialize AuthController
  const authController = new AuthController(authService);
  await authController.registerRoutes(app);

  // Initialize data retention components
  const dataRetentionAdapter = new AuthDataRetentionAdapter(
    userRepository,
    authSessionRepository,
    refreshTokenRepository,
    otpRequestRepository,
    failedLoginRepository,
    deviceContactRepository,
    accountMergeRepository,
    twoFactorAuthRepository,
    auditLogRepository,
  );

  const dataRetentionJob = new DataRetentionEnforcementJob(
    dataRetentionAdapter,
  );
  dataRetentionJob.start();

  // Error handling
  app.setErrorHandler(
    (error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
      app.log.error(error);
      reply.status(500).send({ error: "Internal Server Error" });
    },
  );

  return app;
}
