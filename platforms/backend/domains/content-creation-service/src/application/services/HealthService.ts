import { pool } from "../../infrastructure/database/connection";
import { validateEnv } from "../../config/env-schema";

export interface HealthCheck {
  status: "ok" | "error";
  timestamp: string;
  error?: string;
  details?: Record<string, any>;
}

export interface HealthStatus {
  status: "ok" | "error";
  service: string;
  version: string;
  timestamp: string;
  checks: {
    database: HealthCheck;
    environment: HealthCheck;
  };
}

export class HealthService {
  async getHealthStatus(): Promise<HealthStatus> {
    const healthStatus: HealthStatus = {
      status: "ok",
      service: "content-creation-service",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      checks: {
        database: { status: "ok", timestamp: new Date().toISOString() },
        environment: { status: "ok", timestamp: new Date().toISOString() },
      },
    };

    // Check database connectivity
    try {
      const dbCheck = await pool.query("SELECT NOW()");
      healthStatus.checks.database = {
        status: "ok",
        timestamp: dbCheck.rows[0].now.toISOString(),
      };
    } catch (error) {
      healthStatus.status = "error";
      healthStatus.checks.database = {
        status: "error",
        timestamp: new Date().toISOString(),
        error: (error as Error).message || "Unknown database error",
      };
    }

    // Check environment variables
    try {
      const env = validateEnv();
      const missingVars: string[] = [];

      if (!env.NEXLIOX_CONTENT_CREATION_DB_HOST)
        missingVars.push("NEXLIOX_CONTENT_CREATION_DB_HOST");
      if (!env.NEXLIOX_CONTENT_CREATION_JWT_SECRET)
        missingVars.push("NEXLIOX_CONTENT_CREATION_JWT_SECRET");

      if (missingVars.length > 0) {
        healthStatus.checks.environment = {
          status: "error",
          timestamp: new Date().toISOString(),
          error: `Missing required environment variables: ${missingVars.join(", ")}`,
        };
        healthStatus.status = "error";
      } else {
        healthStatus.checks.environment = {
          status: "ok",
          timestamp: new Date().toISOString(),
          details: {
            NEXLIOX_CONTENT_CREATION_DB_HOST:
              env.NEXLIOX_CONTENT_CREATION_DB_HOST,
            NEXLIOX_CONTENT_CREATION_PORT: env.NEXLIOX_CONTENT_CREATION_PORT,
          },
        };
      }
    } catch (error) {
      healthStatus.status = "error";
      healthStatus.checks.environment = {
        status: "error",
        timestamp: new Date().toISOString(),
        error: (error as Error).message || "Unknown environment error",
      };
    }

    return healthStatus;
  }
}
