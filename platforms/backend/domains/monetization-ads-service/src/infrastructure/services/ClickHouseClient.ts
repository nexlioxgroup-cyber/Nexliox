import { ClickHouse } from 'clickhouse';

export interface ClickHouseConfig {
  host: string;
  port: number;
  username?: string;
  password?: string;
  database?: string;
}

export class ClickHouseClient {
  private readonly client: ClickHouse;

  constructor(config: ClickHouseConfig) {
    this.client = new ClickHouse({
      url: config.host,
      port: config.port,
      basicAuth: config.username && config.password ? {
        username: config.username,
        password: config.password
      } : undefined,
      format: 'json',
      raw: false,
      config: {
        database: config.database || 'monetization_ads'
      }
    });
  }

  /**
   * Insert data into ClickHouse
   * @param table The table to insert into
   * @param data The data to insert
   */
  async insert(table: string, data: any[]): Promise<void> {
    if (data.length === 0) {
      return;
    }

    try {
      // Convert data to tab-separated values format
      const values = data.map(row => {
        return Object.values(row).map(value => {
          if (value === null || value === undefined) {
            return '\\N';
          }
          if (typeof value === 'string') {
            return `'${value.replace(/'/g, "''")}'`;
          }
          return value;
        }).join('\t');
      }).join('\n');

      const query = `INSERT INTO ${table} FORMAT TabSeparated`;
      await this.client.query(query, { data: values + '\n' }).toPromise();
    } catch (error) {
      console.error(`Error inserting data into ClickHouse table ${table}:`, error);
      throw error;
    }
  }

  /**
   * Execute a query against ClickHouse
   * @param query The query to execute
   * @returns The query results
   */
  async query(query: string): Promise<any[]> {
    try {
      const result = await this.client.query(query).toPromise();
      return result;
    } catch (error) {
      console.error('Error executing ClickHouse query:', error);
      throw error;
    }
  }
}