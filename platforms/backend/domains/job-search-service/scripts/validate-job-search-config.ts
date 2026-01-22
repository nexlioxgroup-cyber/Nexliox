#!/usr/bin/env node

/**
 * Script to validate Job Search service configuration
 */

import { config } from "dotenv";
import { join } from "path";
import { validateEnv } from "../config/env-schema";

// Load environment variables
config({ path: join(__dirname, "../.env") });

console.log("Validating Job Search Service Configuration...");
console.log("==========================================");

try {
  // Validate environment variables using Joi schema
  const validatedConfig = validateEnv(process.env);
  
  console.log("✅ Environment variables validation passed");
  
  // Display some key configuration values
  console.log("\nConfiguration Summary:");
  console.log(`Port: ${validatedConfig.NEXLIOX_JOB_SEARCH_PORT}`);
  console.log(`Host: ${validatedConfig.NEXLIOX_JOB_SEARCH_HOST}`);
  console.log(`Database Host: ${validatedConfig.NEXLIOX_JOB_SEARCH_DB_HOST}`);
  console.log(`Database Name: ${validatedConfig.NEXLIOX_JOB_SEARCH_DB_NAME}`);
  console.log(`Redis URL: ${validatedConfig.NEXLIOX_JOB_SEARCH_REDIS_URL}`);
  console.log(`Kafka Brokers: ${validatedConfig.NEXLIOX_JOB_SEARCH_KAFKA_BROKERS}`);
  
  console.log("==========================================");
  console.log("✅ All required configuration is valid");
  process.exit(0);
} catch (error: any) {
  console.error("❌ Configuration validation failed:");
  console.error(error.message);
  console.log("==========================================");
  process.exit(1);
}