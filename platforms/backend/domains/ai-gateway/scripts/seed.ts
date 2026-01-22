#!/usr/bin/env node

import { Pool } from "pg";
import { getConfig } from "../src/bootstrap/config";

async function seedDatabase() {
  const config = getConfig();

  const pool = new Pool({
    host: config.postgresHost,
    port: config.postgresPort,
    database: config.postgresDatabase,
    user: config.postgresUser,
    password: config.postgresPassword,
  });

  try {
    console.log("Seeding database...");

    const client = await pool.connect();

    // Insert sample model versions
    console.log("Inserting sample model versions...");
    await client.query(`
      INSERT INTO model_versions (id, provider, model_name, version, drift_score, last_checked, created_at, updated_at)
      VALUES 
        ('mdl_1', 'openai', 'gpt-3.5-turbo', 'gpt-3.5-turbo-0613', 0.05, NOW(), NOW(), NOW()),
        ('mdl_2', 'openai', 'gpt-4', 'gpt-4-0613', 0.02, NOW(), NOW(), NOW()),
        ('mdl_3', 'anthropic', 'claude-2', 'claude-2.0', 0.01, NOW(), NOW(), NOW())
      ON CONFLICT DO NOTHING;
    `);

    console.log("Database seeding completed successfully");
    client.release();
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedDatabase();
