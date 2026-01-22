import { Pool, PoolClient } from 'pg';
import { Config } from './config';

export async function connectDatabase(config: Config): Promise<Pool> {
  const pool = new Pool({
    connectionString: config.databaseUrl,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  // Test the connection
  try {
    const client: PoolClient = await pool.connect();
    console.log('Database connection established');
    client.release();
  } catch (error) {
    console.error('Failed to connect to database:', error);
    throw error;
  }

  return pool;
}