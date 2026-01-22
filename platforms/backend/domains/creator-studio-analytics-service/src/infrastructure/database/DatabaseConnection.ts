import { Pool, PoolConfig } from "pg";
import { loadConfig } from "../../config/app-config";

class DatabaseConnection {
  private static instance: DatabaseConnection;
  private pool: Pool | null = null;
  private isConnected: boolean = false;

  private constructor() {
    try {
      const config = loadConfig();
      const poolConfig: PoolConfig = {
        host: config.database.host,
        port: config.database.port,
        database: config.database.name,
        user: config.database.user,
        password: process.env[config.database.passwordRef] || "",
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      };

      this.pool = new Pool(poolConfig);

      // Handle pool errors
      this.pool.on("error", (err) => {
        console.error("Unexpected error on idle client", err);
        this.isConnected = false;
      });
      
      this.isConnected = true;
    } catch (error) {
      console.error("Failed to initialize database connection:", error);
      this.isConnected = false;
      this.pool = null;
    }
  }

  public static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  public isConnectedToDatabase(): boolean {
    return this.isConnected && this.pool !== null;
  }

  public getPool(): Pool | null {
    return this.pool;
  }

  public async query(text: string, params?: any[]) {
    if (!this.pool || !this.isConnected) {
      throw new Error("Database connection not available");
    }
    
    try {
      const start = Date.now();
      const res = await this.pool.query(text, params);
      const duration = Date.now() - start;
      console.log("Executed query", { text, duration, rows: res.rowCount });
      return res;
    } catch (error) {
      console.error("Database query error:", error);
      throw error;
    }
  }

  public async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.isConnected = false;
    }
  }
}

export default DatabaseConnection;