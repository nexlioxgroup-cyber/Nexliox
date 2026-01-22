// Load environment variables
require('dotenv').config();

// Validation function to ensure required environment variables are set
const validateEnvVar = (value: string | undefined, name: string, required: boolean = false, defaultValue?: string): string => {
  if (required && (!value || value.trim() === '')) {
    throw new Error(`Required environment variable ${name} is not set`);
  }
  return value || defaultValue || '';
};

export const config = {
  // Server configuration
  PORT: parseInt(process.env.PORT || '3015', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  
  // JWT configuration
  JWT_SECRET: validateEnvVar(process.env.JWT_SECRET, 'JWT_SECRET', true, 'knowledge-qa-service-secret-key'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  
  // Database configuration
  DATABASE_URL: validateEnvVar(process.env.KNOWLEDGE_QA_DB_URL || process.env.DATABASE_URL, 'DATABASE_URL', true, 'postgresql://nexliox_user:password@localhost:5432/nexliox_knowledge_qa'),
  
  // Redis configuration
  REDIS_URL: validateEnvVar(process.env.KNOWLEDGE_QA_REDIS_URL || process.env.REDIS_URL, 'REDIS_URL', false, 'redis://localhost:6379'),
  
  // Vector database configuration (for semantic search)
  PINECONE_API_KEY: validateEnvVar(process.env.PINECONE_API_KEY, 'PINECONE_API_KEY', true),
  PINECONE_ENVIRONMENT: process.env.PINECONE_ENVIRONMENT || 'us-west1-gcp',
  PINECONE_INDEX: process.env.PINECONE_INDEX || 'knowledge-base',
  
  // AI/ML configuration
  OPENAI_API_KEY: validateEnvVar(process.env.OPENAI_API_KEY, 'OPENAI_API_KEY', true),
  OPENAI_MODEL: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
  
  // Knowledge base specific configurations
  MAX_QUESTION_LENGTH: parseInt(process.env.MAX_QUESTION_LENGTH || '1000', 10),
  MAX_ANSWER_LENGTH: parseInt(process.env.MAX_ANSWER_LENGTH || '5000', 10),
  MAX_TAGS_PER_QUESTION: parseInt(process.env.MAX_TAGS_PER_QUESTION || '10', 10),
  MIN_UPVOTES_FOR_ANSWER: parseInt(process.env.MIN_UPVOTES_FOR_ANSWER || '3', 10),
  
  // Search configuration
  SEARCH_RESULTS_LIMIT: parseInt(process.env.SEARCH_RESULTS_LIMIT || '20', 10),
  SEMANTIC_SEARCH_THRESHOLD: parseFloat(process.env.SEMANTIC_SEARCH_THRESHOLD || '0.7'),
  
  // External API configuration
  EXTERNAL_API_TIMEOUT: parseInt(process.env.EXTERNAL_API_TIMEOUT || '5000', 10), // in milliseconds
  
  // Logging configuration
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // Rate limiting
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10), // in milliseconds
};