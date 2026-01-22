import { validateEnv } from "../src/config/env-schema";

try {
  const config = validateEnv();
  console.log("Configuration validation passed");
  console.log(`Environment: ${config.NEXLIOX_ENV}`);
  console.log(`Port: ${config.NEXLIOX_PORT}`);
  console.log(
    `Database: ${config.NEXLIOX_DB_HOST}:${config.NEXLIOX_DB_PORT}/${config.NEXLIOX_DB_NAME}`,
  );
  process.exit(0);
} catch (error) {
  console.error("Configuration validation failed:", error);
  process.exit(1);
}
