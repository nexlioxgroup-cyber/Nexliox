import { config } from "dotenv";
import { validateEnv } from "../src/config/env-schema";

// Load environment variables
config();

// Validate configuration
try {
  validateEnv();
  console.log("Configuration validation passed");
  process.exit(0);
} catch (error) {
  console.error("Configuration validation failed:", error);
  process.exit(1);
}
