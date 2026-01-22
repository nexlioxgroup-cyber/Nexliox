import { Pool } from "pg";

export abstract class PostgreSQLRepository {
  protected dbPool: Pool;

  constructor(dbPool: Pool) {
    this.dbPool = dbPool;
  }

  protected async query(sql: string, params: any[] = []): Promise<any> {
    const client = await this.dbPool.connect();
    try {
      const result = await client.query(sql, params);
      return result;
    } finally {
      client.release();
    }
  }

  protected mapToCamelCase(obj: any): any {
    if (Array.isArray(obj)) {
      return obj.map((item) => this.mapToCamelCase(item));
    }

    if (obj !== null && typeof obj === "object") {
      const mapped: any = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          const camelCaseKey = key.replace(/_([a-z])/g, (g) =>
            g[1].toUpperCase(),
          );
          mapped[camelCaseKey] = obj[key];
        }
      }
      return mapped;
    }

    return obj;
  }

  protected mapToSnakeCase(obj: any): any {
    if (Array.isArray(obj)) {
      return obj.map((item) => this.mapToSnakeCase(item));
    }

    if (obj !== null && typeof obj === "object") {
      const mapped: any = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          const snakeCaseKey = key.replace(
            /[A-Z]/g,
            (letter) => `_${letter.toLowerCase()}`,
          );
          mapped[snakeCaseKey] = obj[key];
        }
      }
      return mapped;
    }

    return obj;
  }
}
