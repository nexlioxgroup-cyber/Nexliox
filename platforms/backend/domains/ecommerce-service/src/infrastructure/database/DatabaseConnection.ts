import { DatabaseService, DatabaseConfig } from './DatabaseService';
import { AppConfig } from '../../../config/app-config';

/**
 * Database connection utility for the E-Commerce Service
 */
export class DatabaseConnection {
  private static instance: DatabaseConnection;
  private databaseService: DatabaseService;

  private constructor() {
    const config = AppConfig.getInstance();
    
    const dbConfig: DatabaseConfig = {
      host: config.get('DB_HOST'),
      port: config.get('DB_PORT'),
      database: config.get('DB_NAME'),
      user: config.get('DB_USER'),
      password: config.get('DB_PASSWORD'),
      maxConnections: 20
    };

    this.databaseService = DatabaseService.getInstance(dbConfig);
  }

  public static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  public getDatabaseService(): DatabaseService {
    return this.databaseService;
  }

  public async healthCheck(): Promise<boolean> {
    return await this.databaseService.healthCheck();
  }

  public async close(): Promise<void> {
    await this.databaseService.close();
  }
}