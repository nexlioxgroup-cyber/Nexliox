import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { StoryService } from '../../application/services/StoryService';
import { Story, StoryView, Highlight, StoryType, StoryVisibility, ModerationStatus } from '../../domain/models';
import { validateSchema, uploadInitSchema, uploadCompleteSchema, interactSchema } from '../../infrastructure/utils/validator';
import { ValidationError } from '../../application/errors/CustomError';

interface UploadInitRequest {
  type: StoryType;
  size: number;
  mimeType?: string;
}

interface UploadCompleteRequest {
  storyId: string;
  mediaRefs: string[];
  type: StoryType;
  interactiveElements?: any[];
}

interface InteractRequest {
  type: string;
  data?: any;
}

export class StoryController {
  constructor(private storyService: StoryService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Health check
    fastify.get('/health', async (request: FastifyRequest, reply: FastifyReply) => {
      return reply.send({ status: 'ok', service: 'story-status' });
    });

    // Initialize story upload
    fastify.post('/stories/upload-init', async (request: FastifyRequest<{ Body: UploadInitRequest }>, reply: FastifyReply) => {
      try {
        // Validate request body
        const validatedBody = validateSchema(uploadInitSchema, request.body);
        const { type, size, mimeType } = validatedBody;
        
        // Generate a story ID and presigned upload URL
        // In a real implementation, this would call an object storage service
        const storyId = 'generated-story-id';
        const uploadUrl = 'https://storage.nexliox.com/upload/' + storyId;
        
        return reply.send({ uploadUrl, storyId });
      } catch (error: any) {
        request.log.error(error);
        if (error instanceof ValidationError) {
          return reply.status(400).send({ error: error.message, details: error.details });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Complete story upload
    fastify.post('/stories/upload-complete', async (request: FastifyRequest<{ Body: UploadCompleteRequest }>, reply: FastifyReply) => {
      try {
        // Validate request body
        const validatedBody = validateSchema(uploadCompleteSchema, request.body);
        const { storyId, mediaRefs, type, interactiveElements } = validatedBody;
        
        // In a real implementation, we would get the user ID from the JWT token
        const userId = 'user-id-from-token';
        
        // Create the story
        const story = await this.storyService.createStory({
          userId,
          mediaRefs,
          type: type as StoryType,
          interactiveElements,
          visibility: StoryVisibility.PUBLIC,
          moderationStatus: ModerationStatus.PENDING,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
        });
        
        return reply.send({ story });
      } catch (error: any) {
        request.log.error(error);
        if (error instanceof ValidationError) {
          return reply.status(400).send({ error: error.message, details: error.details });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get user story timeline
    fastify.get('/stories/:userId/timeline', async (request: FastifyRequest<{ Params: { userId: string } }>, reply: FastifyReply) => {
      try {
        const { userId } = request.params;
        
        // Validate userId format
        if (!userId || userId.length < 1) {
          return reply.status(400).send({ error: 'User ID is required' });
        }
        
        const stories = await this.storyService.getStoriesByUserId(userId);
        return reply.send({ stories });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get specific story
    fastify.get('/stories/:storyId', async (request: FastifyRequest<{ Params: { storyId: string } }>, reply: FastifyReply) => {
      try {
        const { storyId } = request.params;
        
        // Validate storyId format
        if (!storyId || storyId.length < 1) {
          return reply.status(400).send({ error: 'Story ID is required' });
        }
        
        const story = await this.storyService.getStoryById(storyId);
        if (!story) {
          return reply.status(404).send({ error: 'Story not found' });
        }
        
        return reply.send({ story });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Delete a story
    fastify.delete('/stories/:storyId', async (request: FastifyRequest<{ Params: { storyId: string } }>, reply: FastifyReply) => {
      try {
        const { storyId } = request.params;
        
        // Validate storyId format
        if (!storyId || storyId.length < 1) {
          return reply.status(400).send({ error: 'Story ID is required' });
        }
        
        // In a real implementation, we would verify the user owns the story
        await this.storyService.deleteStory(storyId);
        return reply.send({ message: 'Story deleted successfully' });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Interact with a story
    fastify.post('/stories/:storyId/interact', { 
      config: {
        rateLimit: {
          max: 200,
          timeWindow: '1 minute'
        }
      }
    }, async (request: FastifyRequest<{ Params: { storyId: string }, Body: InteractRequest }>, reply: FastifyReply) => {
      try {
        const { storyId } = request.params;
        
        // Validate storyId format
        if (!storyId || storyId.length < 1) {
          return reply.status(400).send({ error: 'Story ID is required' });
        }
        
        // Validate request body
        const validatedBody = validateSchema(interactSchema, request.body);
        const { type, data } = validatedBody;
        
        // In a real implementation, we would get the viewer ID from the JWT token
        const viewerId = 'viewer-id-from-token';
        
        if (type === 'view') {
          // Record story view
          const view = await this.storyService.recordStoryView({
            storyId,
            viewerId,
            viewSeconds: data?.viewSeconds || 0
          });
          return reply.send({ message: 'View recorded', view });
        } else {
          // Handle other interaction types
          return reply.send({ message: 'Interaction recorded' });
        }
      } catch (error: any) {
        request.log.error(error);
        if (error instanceof ValidationError) {
          return reply.status(400).send({ error: error.message, details: error.details });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Save story to highlights
    fastify.post('/stories/:storyId/save-highlight', async (request: FastifyRequest<{ Params: { storyId: string } }>, reply: FastifyReply) => {
      try {
        const { storyId } = request.params;
        
        // Validate storyId format
        if (!storyId || storyId.length < 1) {
          return reply.status(400).send({ error: 'Story ID is required' });
        }
        
        // In a real implementation, we would get the user ID from the JWT token
        const userId = 'user-id-from-token';
        
        const highlight = await this.storyService.saveToHighlights(userId, storyId);
        return reply.send({ message: 'Story saved to highlights', highlight });
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Story not found') {
          return reply.status(404).send({ error: 'Story not found' });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Block a story
    fastify.post('/stories/:storyId/block', async (request: FastifyRequest<{ Params: { storyId: string } }>, reply: FastifyReply) => {
      try {
        const { storyId } = request.params;
        
        // Validate storyId format
        if (!storyId || storyId.length < 1) {
          return reply.status(400).send({ error: 'Story ID is required' });
        }
        
        // In a real implementation, we would get the user ID from the JWT token
        const userId = 'user-id-from-token';
        
        await this.storyService.blockStory(userId, storyId);
        return reply.send({ message: 'Story blocked successfully' });
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Story not found') {
          return reply.status(404).send({ error: 'Story not found' });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Unblock a story
    fastify.post('/stories/:storyId/unblock', async (request: FastifyRequest<{ Params: { storyId: string } }>, reply: FastifyReply) => {
      try {
        const { storyId } = request.params;
        
        // Validate storyId format
        if (!storyId || storyId.length < 1) {
          return reply.status(400).send({ error: 'Story ID is required' });
        }
        
        // In a real implementation, we would get the user ID from the JWT token
        const userId = 'user-id-from-token';
        
        await this.storyService.unblockStory(userId, storyId);
        return reply.send({ message: 'Story unblocked successfully' });
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Story not found') {
          return reply.status(404).send({ error: 'Story not found' });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Functional Requirement: FR-C3 - Create temporary story
    fastify.post('/stories/temporary', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const { userId, mediaRefs, type, interactiveElements, visibility } = request.body as any;
        
        const temporaryStory = await this.storyService.createTemporaryStory({
          userId,
          mediaRefs,
          type: type as StoryType,
          interactiveElements,
          visibility: visibility as StoryVisibility || StoryVisibility.PUBLIC,
          moderationStatus: ModerationStatus.PENDING,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
        });
        
        return reply.send({ story: temporaryStory });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Functional Requirement: FR-C4 - Create view-once story
    fastify.post('/stories/view-once', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const { userId, mediaRefs, type, interactiveElements, visibility } = request.body as any;
        
        const viewOnceStory = await this.storyService.createViewOnceStory({
          userId,
          mediaRefs,
          type: type as StoryType,
          interactiveElements,
          visibility: visibility as StoryVisibility || StoryVisibility.PUBLIC,
          moderationStatus: ModerationStatus.PENDING,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
        });
        
        return reply.send({ story: viewOnceStory });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Functional Requirement: FR-C4 - Check story view status
    fastify.get('/stories/:storyId/view-status', async (request: FastifyRequest<{ Params: { storyId: string } }>, reply: FastifyReply) => {
      try {
        const { storyId } = request.params;
        
        if (!storyId) {
          return reply.status(400).send({ error: 'Story ID is required' });
        }
        
        const viewStatus = await this.storyService.checkStoryViewStatus(storyId);
        return reply.send(viewStatus);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Functional Requirement: FR-CF4 - Create living story
    fastify.post('/stories/living', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const { userId, mediaRefs, type, interactiveElements, visibility } = request.body as any;
        
        const livingStory = await this.storyService.createLivingStory({
          userId,
          mediaRefs,
          type: type as StoryType,
          interactiveElements,
          visibility: visibility as StoryVisibility || StoryVisibility.PUBLIC,
          moderationStatus: ModerationStatus.PENDING,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
        });
        
        return reply.send({ story: livingStory });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Functional Requirement: FR-CF4 - Evolve story
    fastify.post('/stories/:storyId/evolve', async (request: FastifyRequest<{ Params: { storyId: string }, Body: Partial<Story> }>, reply: FastifyReply) => {
      try {
        const { storyId } = request.params;
        const updates = request.body;
        
        if (!storyId) {
          return reply.status(400).send({ error: 'Story ID is required' });
        }
        
        const evolvedStory = await this.storyService.evolveStory(storyId, updates);
        return reply.send({ story: evolvedStory });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Functional Requirement: FR-CF4 - Get story evolution history
    fastify.get('/stories/:storyId/evolution-history', async (request: FastifyRequest<{ Params: { storyId: string } }>, reply: FastifyReply) => {
      try {
        const { storyId } = request.params;
        
        if (!storyId) {
          return reply.status(400).send({ error: 'Story ID is required' });
        }
        
        const history = await this.storyService.getStoryEvolutionHistory(storyId);
        return reply.send({ history });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Functional Requirement: FR-PIN1 - Create status update
    fastify.post('/status-update', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const { userId, content, updateType } = request.body as any;
        
        if (!userId || !content) {
          return reply.status(400).send({ error: 'User ID and content are required' });
        }
        
        const statusUpdate = await this.storyService.createStatusUpdate(userId, content, updateType);
        return reply.send({ statusUpdate });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Functional Requirement: FR-PIN1 - Get status updates
    fastify.get('/status-updates/:userId', async (request: FastifyRequest<{ Params: { userId: string }, Querystring: { limit?: string } }>, reply: FastifyReply) => {
      try {
        const { userId } = request.params;
        const limit = request.query.limit ? parseInt(request.query.limit) : undefined;
        
        if (!userId) {
          return reply.status(400).send({ error: 'User ID is required' });
        }
        
        const statusUpdates = await this.storyService.getStatusUpdates(userId, limit);
        return reply.send({ statusUpdates });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Functional Requirement: FR-PIX1 - Create Pixora story
    fastify.post('/stories/pixora', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const { userId, mediaRefs, storyFormat, interactiveElements, visibility } = request.body as any;
        
        if (!storyFormat) {
          return reply.status(400).send({ error: 'Story format is required' });
        }
        
        const pixoraStory = await this.storyService.createPixoraStory({
          userId: userId,
          mediaRefs: mediaRefs,
          type: StoryType.IMAGE, // Default to image for pixora
          interactiveElements: interactiveElements,
          visibility: visibility as StoryVisibility || StoryVisibility.PUBLIC,
          moderationStatus: ModerationStatus.PENDING,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
          storyFormat: storyFormat
        });
        
        return reply.send({ story: pixoraStory });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Functional Requirement: FR-PIX1 - Apply story effects
    fastify.post('/stories/:storyId/effects', async (request: FastifyRequest<{ Params: { storyId: string }, Body: { effects: string[] } }>, reply: FastifyReply) => {
      try {
        const { storyId } = request.params;
        const { effects } = request.body;
        
        if (!storyId || !effects || effects.length === 0) {
          return reply.status(400).send({ error: 'Story ID and effects are required' });
        }
        
        const updatedStory = await this.storyService.applyStoryEffects(storyId, effects);
        return reply.send({ story: updatedStory });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Functional Requirement: FR-PIX1 - Archive story
    fastify.post('/stories/:storyId/archive', async (request: FastifyRequest<{ Params: { storyId: string } }>, reply: FastifyReply) => {
      try {
        const { storyId } = request.params;
        
        if (!storyId) {
          return reply.status(400).send({ error: 'Story ID is required' });
        }
        
        await this.storyService.archiveStory(storyId);
        return reply.send({ message: 'Story archived successfully' });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Functional Requirement: FR-PIX1 - Get archived stories
    fastify.get('/stories/archived/:userId', async (request: FastifyRequest<{ Params: { userId: string } }>, reply: FastifyReply) => {
      try {
        const { userId } = request.params;
        
        if (!userId) {
          return reply.status(400).send({ error: 'User ID is required' });
        }
        
        const archivedStories = await this.storyService.getArchivedStories(userId);
        return reply.send({ archivedStories });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}