#!/usr/bin/env node

import { validateEnv } from "../config/env-schema";

console.log("Validating environment variables...");
try {
  const env = validateEnv();
  console.log("Environment variables are valid:");
  console.log(`  Environment: ${env.NEXLIOX_ENV}`);
  console.log(`  Port: ${env.NEXLIOX_CONTENT_CREATION_PORT}`);
  console.log(`  Host: ${env.NEXLIOX_CONTENT_CREATION_HOST}`);
  console.log(
    `  Database: ${env.NEXLIOX_CONTENT_CREATION_DB_HOST}:${env.NEXLIOX_CONTENT_CREATION_DB_PORT}/${env.NEXLIOX_CONTENT_CREATION_DB_NAME}`,
  );
  console.log("✅ Environment validation passed");
  process.exit(0);
} catch (error) {
  console.error("❌ Environment validation failed");
  process.exit(1);
}
