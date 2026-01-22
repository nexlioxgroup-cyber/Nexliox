import { Pool } from 'pg';
import { logger } from '@bootstrap/logger';

let pool: Pool | null = null;

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  maxConnections: number;
  idleTimeoutMillis: number;
  connectionTimeoutMillis: number;
  sslMode: 'disable' | 'allow' | 'prefer' | 'require' | 'verify-ca' | 'verify-full';
}

export async function initializeDatabase(config?: Partial<DatabaseConfig>): Promise<void> {
  // Default configuration
  const defaultConfig: DatabaseConfig = {
    host: process.env.NEXLIOX_KNOWLEDGE_QA_DB_HOST || 'localhost',
    port: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_DB_PORT || '5432', 10),
    database: process.env.NEXLIOX_KNOWLEDGE_QA_DB_NAME || 'knowledge_qa_db',
    user: process.env.NEXLIOX_KNOWLEDGE_QA_DB_USER || 'knowledge_qa_user',
    password: process.env.NEXLIOX_KNOWLEDGE_QA_DB_PASSWORD || 'placeholder_password',
    maxConnections: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_DB_MAX_CONNECTIONS || '20', 10),
    idleTimeoutMillis: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_DB_IDLE_TIMEOUT || '30000', 10),
    connectionTimeoutMillis: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_DB_CONNECTION_TIMEOUT || '2000', 10),
    sslMode: (process.env.NEXLIOX_KNOWLEDGE_QA_DB_SSL_MODE as DatabaseConfig['sslMode']) || 'prefer'
  };

  // Merge provided config with defaults
  const finalConfig: DatabaseConfig = { ...defaultConfig, ...config };

  // Log configuration (without password)
  logger.info({
    host: finalConfig.host,
    port: finalConfig.port,
    database: finalConfig.database,
    user: finalConfig.user,
    maxConnections: finalConfig.maxConnections,
    idleTimeoutMillis: finalConfig.idleTimeoutMillis,
    connectionTimeoutMillis: finalConfig.connectionTimeoutMillis,
    sslMode: finalConfig.sslMode
  }, 'Initializing database connection');

  pool = new Pool({
    host: finalConfig.host,
    port: finalConfig.port,
    database: finalConfig.database,
    user: finalConfig.user,
    password: finalConfig.password,
    max: finalConfig.maxConnections,
    idleTimeoutMillis: finalConfig.idleTimeoutMillis,
    connectionTimeoutMillis: finalConfig.connectionTimeoutMillis,
    ssl: finalConfig.sslMode === 'disable' ? false : {
      rejectUnauthorized: finalConfig.sslMode === 'verify-ca' || finalConfig.sslMode === 'verify-full'
    }
  });

  // Test the connection
  try {
    const client = await pool.connect();
    logger.info('Database connection established');
    client.release();
  } catch (err) {
    logger.error({ err }, 'Failed to connect to database');
    throw err;
  }
}

export function getDatabasePool(): Pool {
  if (!pool) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return pool;
}