import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export interface Config {
  port: number;
  host: string;
  logLevel: string;
  elasticsearchHost: string;
  elasticsearchPort: number;
  redisHost: string;
  redisPort: number;
  kafkaBrokers: string[];
  postgresHost: string;
  postgresPort: number;
  postgresDatabase: string;
  postgresUser: string;
  postgresPassword: string;
  aiGatewayHost: string;
  aiGatewayPort: number;
  vectorDbHost: string;
  vectorDbPort: number;
  vectorDbUsername: string;
  vectorDbPassword: string;
  vectorDbDatabase: string;
  vectorDbApiKey: string;
}

export function getConfig(): Config {
  return {
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || '0.0.0.0',
    logLevel: process.env.LOG_LEVEL || 'info',
    elasticsearchHost: process.env.ELASTICSEARCH_HOST || 'localhost',
    elasticsearchPort: parseInt(process.env.ELASTICSEARCH_PORT || '9200', 10),
    redisHost: process.env.REDIS_HOST || 'localhost',
    redisPort: parseInt(process.env.REDIS_PORT || '6379', 10),
    kafkaBrokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
    postgresHost: process.env.POSTGRES_HOST || 'localhost',
    postgresPort: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    postgresDatabase: process.env.POSTGRES_DATABASE || 'search_discovery',
    postgresUser: process.env.POSTGRES_USER || 'postgres',
    postgresPassword: process.env.POSTGRES_PASSWORD || 'postgres',
    aiGatewayHost: process.env.AI_GATEWAY_HOST || 'localhost',
    aiGatewayPort: parseInt(process.env.AI_GATEWAY_PORT || '3000', 10),
    vectorDbHost: process.env.VECTOR_DB_HOST || 'localhost',
    vectorDbPort: parseInt(process.env.VECTOR_DB_PORT || '19530', 10),
    vectorDbUsername: process.env.VECTOR_DB_USERNAME || '',
    vectorDbPassword: process.env.VECTOR_DB_PASSWORD || '',
    vectorDbDatabase: process.env.VECTOR_DB_DATABASE || 'search_vectors',
    vectorDbApiKey: process.env.VECTOR_DB_API_KEY || '',
  };
}