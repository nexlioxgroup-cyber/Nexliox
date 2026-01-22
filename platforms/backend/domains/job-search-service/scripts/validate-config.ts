#!/usr/bin/env node

/**
 * Script to validate Auth service configuration
 */

import { config } from "dotenv";
import { join } from "path";

// Load environment variables
config({ path: join(__dirname, "../.env") });

console.log("Validating Auth Service Configuration...");
console.log("=====================================");

// Check required environment variables
const requiredEnvVars = [
  "NEXLIOX_AUTH_PORT",
  "NEXLIOX_AUTH_HOST",
  "NEXLIOX_AUTH_DB_HOST",
  "NEXLIOX_AUTH_DB_PORT",
  "NEXLIOX_AUTH_DB_NAME",
  "NEXLIOX_AUTH_DB_USER",
];

let isValid = true;

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Missing required environment variable: ${envVar}`);
    isValid = false;
  } else {
    console.log(`✅ ${envVar}: ${process.env[envVar]}`);
  }
}

console.log("=====================================");

if (isValid) {
  console.log("✅ All required configuration variables are present");
  process.exit(0);
} else {
  console.error("❌ Missing required configuration variables");
  process.exit(1);
}
