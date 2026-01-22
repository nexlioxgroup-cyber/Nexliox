import { Pool, PoolClient, QueryResult } from 'pg';
import logger from '@nexliox/logger';

const loggerInstance = logger;

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  maxConnections?: number;
}

export class DatabaseService {
  private static instance: DatabaseService;
  private pool: Pool;

  private constructor(config: DatabaseConfig) {
    this.pool = new Pool({
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user,
      password: config.password,
      max: config.maxConnections || 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    // Handle pool errors
    this.pool.on('error', (err) => {
      loggerInstance.error('Unexpected error on idle client', { error: err });
    });
  }

  public static getInstance(config?: DatabaseConfig): DatabaseService {
    if (!DatabaseService.instance) {
      if (!config) {
        throw new Error('Database configuration required for initialization');
      }
      DatabaseService.instance = new DatabaseService(config);
    }
    return DatabaseService.instance;
  }

  // Execute a query
  async query(text: string, params?: any[]): Promise<QueryResult> {
    const start = Date.now();
    try {
      const res = await this.pool.query(text, params);
      const duration = Date.now() - start;
      loggerInstance.info('Executed query', { text, duration, rowCount: res.rowCount });
      return res;
    } catch (error) {
      const duration = Date.now() - start;
      loggerInstance.error('Failed to execute query', { text, duration, error });
      throw error;
    }
  }

  // Execute a transaction
  async transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      loggerInstance.error('Transaction failed', { error });
      throw error;
    } finally {
      client.release();
    }
  }

  // Get a client from the pool
  async getClient(): Promise<PoolClient> {
    return this.pool.connect();
  }

  // Close the database connection pool
  async close(): Promise<void> {
    await this.pool.end();
    loggerInstance.info('Database connection pool closed');
  }

  // Check database connection health
  async healthCheck(): Promise<boolean> {
    try {
      const client = await this.pool.connect();
      await client.query('SELECT 1');
      client.release();
      return true;
    } catch (error) {
      loggerInstance.error('Database health check failed', { error });
      return false;
    }
  }
}

// Repository base class
export abstract class BaseRepository {
  protected db: DatabaseService;

  constructor(databaseService: DatabaseService) {
    this.db = databaseService;
  }

  protected async findOne<T>(query: string, params: any[]): Promise<T | null> {
    const result = await this.db.query(query, params);
    return result.rows.length > 0 ? result.rows[0] as T : null;
  }

  protected async findMany<T>(query: string, params: any[]): Promise<T[]> {
    const result = await this.db.query(query, params);
    return result.rows as T[];
  }

  protected async create<T>(query: string, params: any[]): Promise<T> {
    const result = await this.db.query(query, params);
    return result.rows[0] as T;
  }

  protected async update<T>(query: string, params: any[]): Promise<T | null> {
    const result = await this.db.query(query, params);
    return result.rows.length > 0 ? result.rows[0] as T : null;
  }

  protected async delete(query: string, params: any[]): Promise<boolean> {
    const result = await this.db.query(query, params);
    return (result.rowCount || 0) > 0;
  }
}