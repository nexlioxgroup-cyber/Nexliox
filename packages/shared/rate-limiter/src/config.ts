/**
 * Configuration for the centralized rate limiting service
 */

export interface RateLimitConfig {
  redisUrl: string;
  defaultLimits: {
    [key: string]: number;
  };
  userTypeLimits: {
    standard: number;  // 50 requests per minute
    creator: number;   // 500 requests per minute
    business: number;  // 2000 requests per minute
  };
  timeWindow: number; // in seconds
  blockDuration: number; // in seconds
}

export const DEFAULT_RATE_LIMIT_CONFIG: RateLimitConfig = {
  redisUrl: process.env.NEXLIOX_REDIS_URL || 'redis://localhost:6379',
  defaultLimits: {
    // Authentication operations
    'auth:login': 10,      // 10 login attempts per hour
    'auth:signup': 5,      // 5 signup attempts per hour
    'auth:otp': 30,        // 30 OTP requests per hour
    'auth:refresh': 100,   // 100 refresh token requests per hour
    
    // User operations
    'user:profile_update': 50,  // 50 profile updates per hour
    'user:post_create': 100,    // 100 posts per hour
    'user:comment_create': 200, // 200 comments per hour
    'user:like': 1000,          // 1000 likes per hour
    
    // Payment operations
    'payment:transaction': 50,  // 50 transactions per hour
    
    // Video operations
    'video:upload': 10,         // 10 uploads per hour
    'video:view': 1000,         // 1000 views per hour
    
    // API operations (general)
    'api:read': 1000,           // 1000 read operations per hour
    'api:write': 100,           // 100 write operations per hour
  },
  userTypeLimits: {
    standard: 50,   // 50 requests per minute
    creator: 500,   // 500 requests per minute
    business: 2000  // 2000 requests per minute
  },
  timeWindow: 60, // 1 minute in seconds
  blockDuration: 10 * 60, // 10 minutes in seconds
};