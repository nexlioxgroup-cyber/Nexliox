import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export interface Config {
  port: number;
  host: string;
  logLevel: string;
  stripeSecretKey: string;
  postgresHost: string;
  postgresPort: number;
  postgresDatabase: string;
  postgresUser: string;
  postgresPassword: string;
  kafkaBrokers: string[];
  clickhouseHost: string;
  clickhousePort: number;
  clickhouseUsername?: string;
  clickhousePassword?: string;
  clickhouseDatabase?: string;
}

export function getConfig(): Config {
  return {
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || '0.0.0.0',
    logLevel: process.env.LOG_LEVEL || 'info',
    stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',
    postgresHost: process.env.POSTGRES_HOST || 'localhost',
    postgresPort: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    postgresDatabase: process.env.POSTGRES_DATABASE || 'payments',
    postgresUser: process.env.POSTGRES_USER || 'postgres',
    postgresPassword: process.env.POSTGRES_PASSWORD || 'postgres',
    kafkaBrokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
    clickhouseHost: process.env.CLICKHOUSE_HOST || 'localhost',
    clickhousePort: parseInt(process.env.CLICKHOUSE_PORT || '8123', 10),
    clickhouseUsername: process.env.CLICKHOUSE_USERNAME,
    clickhousePassword: process.env.CLICKHOUSE_PASSWORD,
    clickhouseDatabase: process.env.CLICKHOUSE_DATABASE || 'payments_analytics',
  };
}