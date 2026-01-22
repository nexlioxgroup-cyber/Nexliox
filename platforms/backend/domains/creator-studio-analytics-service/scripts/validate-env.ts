#!/usr/bin/env node

import { loadConfig } from "../src/config/app-config";

try {
  const config = loadConfig();
  console.log("Environment validation successful");
  console.log("Config:", JSON.stringify(config, null, 2));
} catch (error) {
  console.error("Environment validation failed:", error.message);
  process.exit(1);
}
