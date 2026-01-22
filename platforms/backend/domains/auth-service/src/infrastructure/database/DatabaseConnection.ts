import { Pool, PoolConfig } from "pg";
import { loadAppConfig } from "../../../config/app-config";
import { SecretsResolver } from "../../../config/secrets";

class DatabaseConnection {
  private static instance: DatabaseConnection;
  private pool!: Pool;
  private initialized: boolean = false;

  private constructor() {
    // Constructor is now empty, initialization happens in async initialize method
  }

  private async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    const config = loadAppConfig();

    // Resolve database password from Vault/KMS
    const dbPassword = await SecretsResolver.resolveSecret(
      config.dbPasswordRef,
    );

    const poolConfig: PoolConfig = {
      host: config.dbHost,
      port: config.dbPort,
      database: config.dbName,
      user: config.dbUser,
      password: dbPassword,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    };

    this.pool = new Pool(poolConfig);

    // Handle pool errors
    this.pool.on("error", (err) => {
      console.error("Unexpected error on idle client", err);
      process.exit(-1);
    });

    this.initialized = true;
  }

  public static async getInstance(): Promise<DatabaseConnection> {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
      await DatabaseConnection.instance.initialize();
    }
    return DatabaseConnection.instance;
  }

  public getPool(): Pool {
    if (!this.initialized) {
      throw new Error(
        "DatabaseConnection not initialized. Call getInstance() first.",
      );
    }
    return this.pool;
  }

  public async query(text: string, params?: any[]) {
    const start = Date.now();
    const res = await this.pool.query(text, params);
    const duration = Date.now() - start;
    console.log("Executed query", { text, duration, rows: res.rowCount });
    return res;
  }

  public async close(): Promise<void> {
    if (this.initialized) {
      await this.pool.end();
    }
  }
}

export default DatabaseConnection;
