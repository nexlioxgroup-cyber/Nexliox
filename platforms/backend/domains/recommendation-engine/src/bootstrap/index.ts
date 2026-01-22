import { FastifyInstance } from 'fastify';
import { createServer } from './server';
import { connectDatabase } from './database';
import { connectRedis } from './redis';
import { initializeTelemetry } from './telemetry';
import { loadConfig } from './config';
import { createContainer } from './di-container';

export async function bootstrap(): Promise<void> {
  // Load configuration
  const config = loadConfig();
  
  // Initialize telemetry
  initializeTelemetry(config);
  
  // Connect to database
  const db = await connectDatabase(config);
  
  // Connect to Redis
  const redis = await connectRedis(config);
  
  // Create DI container
  const container = createContainer(db, redis);
  
  // Create and start server
  const server: FastifyInstance = await createServer(config, db, redis, container);
  
  try {
    await server.listen({ port: config.port, host: '0.0.0.0' });
    console.log(`Recommendation Engine Service listening on port ${config.port}`);
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}