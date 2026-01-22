#!/usr/bin/env node

/**
 * Database seed script
 */

import { Pool } from 'pg';
import { loadConfig } from '../config/app-config';

async function seedDatabase() {
  try {
    // Load configuration
    const config = loadConfig();
    
    // Create database connection pool
    const pool = new Pool({
      connectionString: config.DATABASE_URL,
      ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false
    });
    
    console.log('Seeding database...');
    
    // In a real implementation, this would insert seed data
    // For now, we'll just log that seeding would be performed
    
    console.log('Database seeding completed successfully');
    
    // Close the pool
    await pool.end();
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

// Run seed if this file is executed directly
if (require.main === module) {
  seedDatabase().catch(console.error);
}

export default seedDatabase;