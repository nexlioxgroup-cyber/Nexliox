import fastify, { FastifyInstance } from 'fastify';
import { appConfig } from '../../config/app-config';

export async function bootstrap(): Promise<FastifyInstance> {
  // Create Fastify app instance
  const app: FastifyInstance = fastify({
    logger: {
      level: appConfig.logLevel
    }
  });

  // Return the app instance
  return app;
}