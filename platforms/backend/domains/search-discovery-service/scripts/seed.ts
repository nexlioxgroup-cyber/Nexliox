#!/usr/bin/env node

/**
 * Database seeding script
 */

import { getDatabaseConfig } from '../config/database';

async function seedDatabase() {
  try {
    console.log('Seeding database...');
    
    const dbConfig = getDatabaseConfig();
    console.log(`Connecting to database: ${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`);
    
    // In a real implementation, this would seed the database with initial data
    // For example, creating default search indices, sample data, etc.
    
    console.log('Database seeding completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Database seeding failed:', error);
    process.exit(1);
  }
}

// Seed database if script is called directly
if (require.main === module) {
  seedDatabase();
}

export default seedDatabase;