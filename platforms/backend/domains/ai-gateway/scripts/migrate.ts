#!/usr/bin/env node

import { Pool } from "pg";
import { getConfig } from "../src/bootstrap/config";

async function runMigrations() {
  const config = getConfig();

  const pool = new Pool({
    host: config.postgresHost,
    port: config.postgresPort,
    database: config.postgresDatabase,
    user: config.postgresUser,
    password: config.postgresPassword,
  });

  try {
    console.log("Running migrations...");

    // In a real implementation, we would use a migration library like node-pg-migrate
    // For now, we'll just check if the tables exist

    const client = await pool.connect();

    // Check if ai_requests table exists
    const aiRequestsResult = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'ai_requests'
      );
    `);

    if (!aiRequestsResult.rows[0].exists) {
      console.log("Creating ai_requests table...");
      await client.query(`
        CREATE TABLE ai_requests (
          id VARCHAR(255) PRIMARY KEY,
          service VARCHAR(100) NOT NULL,
          model_id VARCHAR(100) NOT NULL,
          latency_class VARCHAR(20) NOT NULL CHECK (latency_class IN ('real-time', 'offline')),
          input_hash VARCHAR(255) NOT NULL,
          status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
      `);
    }

    console.log("Migrations completed successfully");
    client.release();
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigrations();
