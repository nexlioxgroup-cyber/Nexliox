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
}

export function getConfig(): Config {
  return {
    port: 3000,
    host: '0.0.0.0',
    logLevel: 'info',
    stripeSecretKey: 'sk_test_1234567890',
    postgresHost: 'localhost',
    postgresPort: 5432,
    postgresDatabase: 'payments_test',
    postgresUser: 'postgres',
    postgresPassword: 'postgres',
    kafkaBrokers: ['localhost:9092'],
  };
}