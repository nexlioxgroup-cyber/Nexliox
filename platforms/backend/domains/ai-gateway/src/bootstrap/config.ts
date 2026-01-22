import dotenv from "dotenv";

// Load environment variables
dotenv.config();

export interface Config {
  port: number;
  host: string;
  logLevel: string;
  openaiApiKey: string;
  anthropicApiKey: string;
  cohereApiKey: string;
  pineconeApiKey: string;
  pineconeEnvironment: string;
  pineconeIndex: string;
  weaviateHost: string;
  weaviateScheme: string;
  kafkaBrokers: string[];
  postgresHost: string;
  postgresPort: number;
  postgresDatabase: string;
  postgresUser: string;
  postgresPassword: string;
  redisHost: string;
  redisPort: number;
}

export function getConfig(): Config {
  return {
    port: parseInt(process.env.PORT || "3000", 10),
    host: process.env.HOST || "0.0.0.0",
    logLevel: process.env.LOG_LEVEL || "info",
    openaiApiKey: process.env.OPENAI_API_KEY || "",
    anthropicApiKey: process.env.ANTHROPIC_API_KEY || "",
    cohereApiKey: process.env.COHERE_API_KEY || "",
    pineconeApiKey: process.env.PINECONE_API_KEY || "",
    pineconeEnvironment: process.env.PINECONE_ENVIRONMENT || "",
    pineconeIndex: process.env.PINECONE_INDEX || "",
    weaviateHost: process.env.WEAVIATE_HOST || "localhost:8080",
    weaviateScheme: process.env.WEAVIATE_SCHEME || "http",
    kafkaBrokers: process.env.KAFKA_BROKERS?.split(",") || ["localhost:9092"],
    postgresHost: process.env.POSTGRES_HOST || "localhost",
    postgresPort: parseInt(process.env.POSTGRES_PORT || "5432", 10),
    postgresDatabase: process.env.POSTGRES_DATABASE || "ai_gateway",
    postgresUser: process.env.POSTGRES_USER || "postgres",
    postgresPassword: process.env.POSTGRES_PASSWORD || "postgres",
    redisHost: process.env.REDIS_HOST || "localhost",
    redisPort: parseInt(process.env.REDIS_PORT || "6379", 10),
  };
}
