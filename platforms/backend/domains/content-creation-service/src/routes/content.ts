import { FastifyInstance, FastifyPluginCallback } from 'fastify';
import { ContentService } from '../application/services/ContentService';
import { ContentRepository } from '../repositories/ContentRepository';
import { CollaborativeContentRepository } from '../repositories/CollaborativeContentRepository';
import { ContentController } from '../presentation/controllers/ContentController';

const contentRoutes: FastifyPluginCallback = (server, options, done) => {
  // Initialize repositories
  const contentRepository = new ContentRepository();
  const collaborativeContentRepository = new CollaborativeContentRepository();
  
  // Initialize service
  const contentService = new ContentService(contentRepository, collaborativeContentRepository);
  
  // Initialize controller
  const contentController = new ContentController(contentService);
  
  // Register routes through the controller
  contentController.registerRoutes(server);
  
  done();
};

export { contentRoutes };