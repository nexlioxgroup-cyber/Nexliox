import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  // Server configuration
  PORT: parseInt(process.env.PORT || '3013', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  
  // JWT configuration
  JWT_SECRET: process.env.JWT_SECRET || 'events-scheduling-service-secret-key',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  
  // Database configuration
  DATABASE_URL: process.env.EVENTS_SCHEDULING_DB_URL || 
                process.env.DATABASE_URL || 
                'postgresql://nexliox_user:password@localhost:5432/nexliox_events_scheduling',
  
  // Redis configuration
  REDIS_URL: process.env.EVENTS_SCHEDULING_REDIS_URL || 
             process.env.REDIS_URL || 
             'redis://localhost:6379',
  
  // Event scheduling specific configurations
  MAX_EVENT_ATTENDEES: parseInt(process.env.MAX_EVENT_ATTENDEES || '1000', 10),
  MAX_EVENT_DURATION_HOURS: parseInt(process.env.MAX_EVENT_DURATION_HOURS || '24', 10),
  DEFAULT_TIMEZONE: process.env.DEFAULT_TIMEZONE || 'UTC',
  NOTIFICATION_LEAD_TIME_MINUTES: parseInt(process.env.NOTIFICATION_LEAD_TIME_MINUTES || '15', 10),
  
  // Calendar sync configuration
  GOOGLE_CALENDAR_CLIENT_ID: process.env.GOOGLE_CALENDAR_CLIENT_ID,
  GOOGLE_CALENDAR_CLIENT_SECRET: process.env.GOOGLE_CALENDAR_CLIENT_SECRET,
  GOOGLE_CALENDAR_REDIRECT_URI: process.env.GOOGLE_CALENDAR_REDIRECT_URI,
  
  // External API configuration
  EXTERNAL_API_TIMEOUT: parseInt(process.env.EXTERNAL_API_TIMEOUT || '5000', 10), // in milliseconds
  
  // Logging configuration
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // Rate limiting
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10), // in milliseconds
};