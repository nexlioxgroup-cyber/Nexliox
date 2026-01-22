import { Pool } from 'pg';

export interface HealthStatus {
  status: 'ok' | 'error' | 'degraded';
  service: string;
  version: string;
  timestamp: string;
  dependencies: {
    database: 'ok' | 'error' | 'unknown';
    redis?: 'ok' | 'error' | 'unknown';
    kafka?: 'ok' | 'error' | 'unknown';
    temporal?: 'ok' | 'error' | 'unknown';
  };
}

export class HealthCheckService {
  constructor(private db: Pool) {}

  async checkHealth(): Promise<HealthStatus> {
    // Check database connection
    let dbStatus: 'ok' | 'error' | 'unknown' = 'unknown';
    try {
      await this.db.query('SELECT 1');
      dbStatus = 'ok';
    } catch (err) {
      dbStatus = 'error';
    }

    return {
      status: dbStatus === 'ok' ? 'ok' : 'error',
      service: 'events-scheduling',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      dependencies: {
        database: dbStatus
      }
    };
  }
}