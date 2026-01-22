/**
 * Cache configuration
 */
export interface CacheConfig {
  redis: {
    host: string;
    port: number;
    password?: string;
    db: number;
    ttl: number;
  };
  elasticsearch: {
    node: string;
    auth?: {
      username: string;
      password: string;
    };
    tls?: {
      ca?: string;
      rejectUnauthorized: boolean;
    };
  };
}

/**
 * Get cache configuration
 * @returns Cache configuration
 */
export function getCacheConfig(): CacheConfig {
  return {
    redis: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
      password: process.env.REDIS_PASSWORD,
      db: parseInt(process.env.REDIS_DB || '0', 10),
      ttl: parseInt(process.env.REDIS_TTL || '3600', 10) // 1 hour default
    },
    elasticsearch: {
      node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
      auth: process.env.ELASTICSEARCH_USERNAME && process.env.ELASTICSEARCH_PASSWORD ? {
        username: process.env.ELASTICSEARCH_USERNAME,
        password: process.env.ELASTICSEARCH_PASSWORD
      } : undefined,
      tls: process.env.ELASTICSEARCH_CA ? {
        ca: process.env.ELASTICSEARCH_CA,
        rejectUnauthorized: process.env.ELASTICSEARCH_REJECT_UNAUTHORIZED !== 'false'
      } : undefined
    }
  };
}