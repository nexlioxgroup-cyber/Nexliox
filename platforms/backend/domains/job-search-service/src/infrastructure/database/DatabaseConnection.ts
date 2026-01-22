import sqlite3 from 'sqlite3';

export class DatabaseConnection {
  private static instance: DatabaseConnection;

  private constructor() {}

  public static async getInstance(): Promise<DatabaseConnection> {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  public getDb(): null {
    return null;
  }

  public async close(): Promise<void> {
    // No-op for in-memory implementation
    return Promise.resolve();
  }
}

export default DatabaseConnection;