#!/usr/bin/env node

import { Pool } from 'pg';
import { getConfig } from '../src/bootstrap/config';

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
    console.log('Seeding database...');
    
    const client = await pool.connect();
    
    // Insert sample payment intents
    console.log('Inserting sample payment intents...');
    await client.query(`
      INSERT INTO payment_intents (id, method_token, payer_id, amount, currency, status, created_at, updated_at)
      VALUES 
        ('pi_1', 'pm_1', 'user_1', 1000, 'usd', 'captured', NOW(), NOW()),
        ('pi_2', 'pm_2', 'user_2', 2000, 'eur', 'authorized', NOW(), NOW()),
        ('pi_3', 'pm_3', 'user_3', 1500, 'gbp', 'pending', NOW(), NOW())
      ON CONFLICT DO NOTHING;
    `);
    
    console.log('Database seeding completed successfully');
    client.release();
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedDatabase();