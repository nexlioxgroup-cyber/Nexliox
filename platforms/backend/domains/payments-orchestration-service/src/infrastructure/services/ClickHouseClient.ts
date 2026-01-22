import { ClickHouse } from 'clickhouse';
import { getConfig } from '@bootstrap/config';

export interface ClickHouseConfig {
  host: string;
  port: number;
  username?: string;
  password?: string;
  database?: string;
}

export interface PaymentEvent {
  event_ts: Date;
  payment_intent_id: string;
  user_id: string;
  event_type: 'payment_intent_created' | 'payment_intent_captured' | 'payment_intent_failed' | 'refund_created' | 'payout_initiated' | 'payout_completed' | 'payout_failed';
  amount: number;
  currency: string;
  status: string;
  metadata_json: string; // JSON string containing additional metadata
}

export interface PaymentAggregate {
  date: Date;
  user_id: string;
  total_payments: number;
  total_payment_amount: number;
  total_refunds: number;
  total_refund_amount: number;
  total_payouts: number;
  total_payout_amount: number;
  success_rate: number;
}

export class ClickHouseClient {
  private readonly client: ClickHouse;

  constructor() {
    const config = getConfig();
    this.client = new ClickHouse({
      url: config.clickhouseHost,
      port: config.clickhousePort,
      basicAuth: config.clickhouseUsername && config.clickhousePassword ? {
        username: config.clickhouseUsername,
        password: config.clickhousePassword
      } : undefined,
      format: 'json',
      raw: false,
      config: {
        database: config.clickhouseDatabase || 'payments_analytics'
      }
    });
  }

  /**
   * Insert payment events into ClickHouse
   * @param events The payment events to insert
   */
  async insertPaymentEvents(events: PaymentEvent[]): Promise<void> {
    if (events.length === 0) {
      return;
    }

    try {
      // Convert data to tab-separated values format
      const values = events.map(row => {
        return Object.values(row).map(value => {
          if (value === null || value === undefined) {
            return '\\N';
          }
          if (typeof value === 'string') {
            return `'${value.replace(/'/g, "''")}'`;
          }
          if (value instanceof Date) {
            return `'${value.toISOString().slice(0, 19).replace('T', ' ')}'`;
          }
          return value;
        }).join('\t');
      }).join('\n');

      const query = `INSERT INTO payment_events FORMAT TabSeparated`;
      await this.client.query(query, { data: values + '\n' }).toPromise();
      console.log(`Successfully inserted ${events.length} payment events into ClickHouse`);
    } catch (error) {
      console.error(`Error inserting payment events into ClickHouse:`, error);
      throw error;
    }
  }

  /**
   * Insert payment aggregates into ClickHouse
   * @param aggregates The payment aggregates to insert
   */
  async insertPaymentAggregates(aggregates: PaymentAggregate[]): Promise<void> {
    if (aggregates.length === 0) {
      return;
    }

    try {
      // Convert data to tab-separated values format
      const values = aggregates.map(row => {
        return Object.values(row).map(value => {
          if (value === null || value === undefined) {
            return '\\N';
          }
          if (typeof value === 'string') {
            return `'${value.replace(/'/g, "''")}'`;
          }
          if (value instanceof Date) {
            return `'${value.toISOString().slice(0, 19).replace('T', ' ')}'`;
          }
          return value;
        }).join('\t');
      }).join('\n');

      const query = `INSERT INTO payment_aggregates FORMAT TabSeparated`;
      await this.client.query(query, { data: values + '\n' }).toPromise();
      console.log(`Successfully inserted ${aggregates.length} payment aggregates into ClickHouse`);
    } catch (error) {
      console.error(`Error inserting payment aggregates into ClickHouse:`, error);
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