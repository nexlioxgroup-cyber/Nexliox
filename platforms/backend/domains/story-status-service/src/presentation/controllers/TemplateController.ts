import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { TemplateService } from '../../application/services/TemplateService';
import { Template } from '../../domain/models';

export class TemplateController {
  constructor(private templateService: TemplateService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Create a new template
    fastify.post('/templates', async (request: FastifyRequest<{ Body: Omit<Template, 'id' | 'createdAt' | 'updatedAt'> }>, reply: FastifyReply) => {
      try {
        // In a real implementation, we would get the user ID from the JWT token
        const ownerId = 'user-id-from-token';
        
        const templateData = {
          ...request.body,
          ownerId
        };
        
        // Create the template
        const template = await this.templateService.createTemplate(templateData);
        
        return reply.status(201).send({ template });
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Owner ID is required' || error.message === 'Template name is required' || error.message === 'Tags must be an array') {
          return reply.status(400).send({ error: error.message });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get a template by ID
    fastify.get('/templates/:templateId', async (request: FastifyRequest<{ Params: { templateId: string } }>, reply: FastifyReply) => {
      try {
        const { templateId } = request.params;
        
        // Validate templateId format
        if (!templateId || templateId.length < 1) {
          return reply.status(400).send({ error: 'Template ID is required' });
        }
        
        const template = await this.templateService.getTemplateById(templateId);
        if (!template) {
          return reply.status(404).send({ error: 'Template not found' });
        }
        
        return reply.send({ template });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get templates by owner ID
    fastify.get('/templates/user/:userId', async (request: FastifyRequest<{ Params: { userId: string } }>, reply: FastifyReply) => {
      try {
        const { userId } = request.params;
        
        // Validate userId format
        if (!userId || userId.length < 1) {
          return reply.status(400).send({ error: 'User ID is required' });
        }
        
        const templates = await this.templateService.getTemplatesByOwnerId(userId);
        return reply.send({ templates });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get public templates
    fastify.get('/templates/public', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const templates = await this.templateService.getPublicTemplates();
        return reply.send({ templates });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get templates by category
    fastify.get('/templates/category/:category', async (request: FastifyRequest<{ Params: { category: string } }>, reply: FastifyReply) => {
      try {
        const { category } = request.params;
        
        const templates = await this.templateService.getTemplatesByCategory(category);
        return reply.send({ templates });
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Category is required') {
          return reply.status(400).send({ error: error.message });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get templates by tag
    fastify.get('/templates/tag/:tag', async (request: FastifyRequest<{ Params: { tag: string } }>, reply: FastifyReply) => {
      try {
        const { tag } = request.params;
        
        const templates = await this.templateService.getTemplatesByTag(tag);
        return reply.send({ templates });
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Tag is required') {
          return reply.status(400).send({ error: error.message });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Search templates by name
    fastify.get('/templates/search', async (request: FastifyRequest<{ Querystring: { q: string } }>, reply: FastifyReply) => {
      try {
        const { q } = request.query;
        
        if (!q) {
          return reply.status(400).send({ error: 'Search query is required' });
        }
        
        const templates = await this.templateService.searchTemplatesByName(q);
        return reply.send({ templates });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get top rated templates
    fastify.get('/templates/top-rated', async (request: FastifyRequest<{ Querystring: { limit?: string } }>, reply: FastifyReply) => {
      try {
        const limit = request.query.limit ? parseInt(request.query.limit) : undefined;
        
        const templates = await this.templateService.getTopRatedTemplates(limit);
        return reply.send({ templates });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Update a template
    fastify.patch('/templates/:templateId', async (request: FastifyRequest<{ Params: { templateId: string }, Body: Partial<Omit<Template, 'id' | 'createdAt' | 'ownerId'>> }>, reply: FastifyReply) => {
      try {
        const { templateId } = request.params;
        
        // Validate templateId format
        if (!templateId || templateId.length < 1) {
          return reply.status(400).send({ error: 'Template ID is required' });
        }
        
        // Get existing template
        const existingTemplate = await this.templateService.getTemplateById(templateId);
        if (!existingTemplate) {
          return reply.status(404).send({ error: 'Template not found' });
        }
        
        // In a real implementation, we would verify the user owns the template
        const ownerId = 'user-id-from-token';
        if (existingTemplate.ownerId !== ownerId) {
          return reply.status(403).send({ error: 'Access denied' });
        }
        
        // Update the template
        const template = await this.templateService.updateTemplate({
          ...existingTemplate,
          ...request.body
        });
        
        return reply.send({ template });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Delete a template
    fastify.delete('/templates/:templateId', async (request: FastifyRequest<{ Params: { templateId: string } }>, reply: FastifyReply) => {
      try {
        const { templateId } = request.params;
        
        // Validate templateId format
        if (!templateId || templateId.length < 1) {
          return reply.status(400).send({ error: 'Template ID is required' });
        }
        
        // Get existing template
        const existingTemplate = await this.templateService.getTemplateById(templateId);
        if (!existingTemplate) {
          return reply.status(404).send({ error: 'Template not found' });
        }
        
        // In a real implementation, we would verify the user owns the template
        const ownerId = 'user-id-from-token';
        if (existingTemplate.ownerId !== ownerId) {
          return reply.status(403).send({ error: 'Access denied' });
        }
        
        await this.templateService.deleteTemplate(templateId);
        return reply.send({ message: 'Template deleted successfully' });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Increment template usage count
    fastify.post('/templates/:templateId/use', async (request: FastifyRequest<{ Params: { templateId: string } }>, reply: FastifyReply) => {
      try {
        const { templateId } = request.params;
        
        // Validate templateId format
        if (!templateId || templateId.length < 1) {
          return reply.status(400).send({ error: 'Template ID is required' });
        }
        
        // Increment usage count
        const template = await this.templateService.incrementTemplateUsage(templateId);
        return reply.send({ template });
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Template not found') {
          return reply.status(404).send({ error: 'Template not found' });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Rate a template
    fastify.post('/templates/:templateId/rate', async (request: FastifyRequest<{ Params: { templateId: string }, Body: { rating: number } }>, reply: FastifyReply) => {
      try {
        const { templateId } = request.params;
        const { rating } = request.body;
        
        // Validate templateId format
        if (!templateId || templateId.length < 1) {
          return reply.status(400).send({ error: 'Template ID is required' });
        }
        
        // Validate rating
        if (rating === undefined || rating < 1 || rating > 5) {
          return reply.status(400).send({ error: 'Rating must be between 1 and 5' });
        }
        
        // Rate the template
        const template = await this.templateService.rateTemplate(templateId, rating);
        return reply.send({ template });
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Template not found') {
          return reply.status(404).send({ error: 'Template not found' });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}