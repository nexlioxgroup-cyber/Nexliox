#!/usr/bin/env node

import { Pool } from 'pg';
import { getConfig } from '../src/bootstrap/config';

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
    console.log('Running migrations...');
    
    const client = await pool.connect();
    
    // Check if payment_intents table exists
    const paymentIntentsResult = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'payment_intents'
      );
    `);
    
    if (!paymentIntentsResult.rows[0].exists) {
      console.log('Creating payment_intents table...');
      await client.query(`
        CREATE TABLE payment_intents (
          id VARCHAR(255) PRIMARY KEY,
          method_token VARCHAR(255) NOT NULL,
          payer_id VARCHAR(255) NOT NULL,
          amount INTEGER NOT NULL,
          currency VARCHAR(3) NOT NULL,
          status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'authorized', 'captured', 'failed', 'cancelled')),
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
      `);
    }
    
    console.log('Migrations completed successfully');
    client.release();
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigrations();