import { Pool, PoolConfig } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Database connection configuration
const dbConfig: PoolConfig = {
  host: process.env.NEXLIOX_STORY_DB_HOST || 'localhost',
  port: process.env.NEXLIOX_STORY_DB_PORT ? parseInt(process.env.NEXLIOX_STORY_DB_PORT) : 5432,
  database: process.env.NEXLIOX_STORY_DB_NAME || 'nexliox_story',
  user: process.env.NEXLIOX_STORY_DB_USER || 'postgres',
  password: process.env.NEXLIOX_STORY_DB_PASSWORD || 'password',
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
  ssl: process.env.NEXLIOX_ENV === 'production' ? { rejectUnauthorized: false } : false
};

// Create a new pool instance
export const dbPool = new Pool(dbConfig);

// Handle pool errors
dbPool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Gracefully shutdown the pool
export async function closeDatabaseConnection(): Promise<void> {
  await dbPool.end();
  console.log('Database connection pool closed');
}