import { Pool, PoolConfig } from "pg";
import { validateEnv } from "../../config/env-schema";

const env = validateEnv();

const poolConfig: PoolConfig = {
  host: env.NEXLIOX_CONTENT_CREATION_DB_HOST,
  port: parseInt(env.NEXLIOX_CONTENT_CREATION_DB_PORT, 10),
  database: env.NEXLIOX_CONTENT_CREATION_DB_NAME,
  user: env.NEXLIOX_CONTENT_CREATION_DB_USER,
  password: env.NEXLIOX_CONTENT_CREATION_DB_PASSWORD,
  ssl: env.NEXLIOX_CONTENT_CREATION_DB_SSL === "true" ? true : false,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
};

export const pool = new Pool(poolConfig);

// Test the connection
pool.query("SELECT NOW()", (err, res) => {
  if (err) {
    console.error("Database connection error:", err.stack);
  } else {
    console.log("Database connected successfully");
  }
});
