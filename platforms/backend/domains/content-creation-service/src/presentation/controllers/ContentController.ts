import { FastifyInstance, RequestHandler } from 'fastify';
import { ContentService } from '../../application/services/ContentService';
import { Content, CollaborativeContent } from '../../models';
import { NotFoundError, ValidationError } from '../../domain/errors/CustomError';

export class ContentController {
  constructor(private contentService: ContentService) {}

  registerRoutes(app: FastifyInstance): void {
    // Content creation and management
    app.post('/contents', this.createContent.bind(this));
    app.get('/contents/:id', this.getContentById.bind(this));
    app.get('/contents/author/:authorId', this.getContentsByAuthorId.bind(this));
    app.get('/contents/persona/:personaId', this.getContentsByPersonaId.bind(this));
    app.put('/contents/:id', this.updateContent.bind(this));
    app.delete('/contents/:id', this.deleteContent.bind(this));

    // Collaborative content endpoints
    app.post('/contents/:id/collaborators', this.addCollaborator.bind(this));
    app.delete('/contents/:id/collaborators/:userId', this.removeCollaborator.bind(this));
    app.get('/contents/:id/collaborative', this.getCollaborativeContentByBaseContentId.bind(this));

    // Interactive story endpoints
    app.post('/stories', this.createInteractiveStory.bind(this));
    app.get('/stories/:id', this.getInteractiveStoryById.bind(this));
    app.post('/stories/:id/chapters', this.addChapterToStory.bind(this));
    app.get('/stories/:id/chapters', this.getStoryChapters.bind(this));

    // Content expiry cleanup
    app.post('/contents/cleanup-expired', this.cleanupExpiredContent.bind(this));
  }

  private createContent: RequestHandler = async (req, res) => {
    try {
      const contentData = req.body as Omit<Content, 'id' | 'createdAt' | 'updatedAt'>;
      
      // Add author ID from auth context if not provided
      if (!contentData.authorId) {
        contentData.authorId = (req as any).user?.id || 'anonymous';
      }
      
      const content = await this.contentService.createContent(contentData);
      
      res.status(201).send({ content });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).send({ error: error.message });
      } else {
        res.status(500).send({ error: 'Internal Server Error' });
      }
    }
  };

  private getContentById: RequestHandler = async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      const content = await this.contentService.getContentById(id);
      
      if (!content) {
        res.status(404).send({ error: 'Content not found' });
        return;
      }
      
      res.send({ content });
    } catch (error) {
      res.status(500).send({ error: 'Internal Server Error' });
    }
  };

  private getContentsByAuthorId: RequestHandler = async (req, res) => {
    try {
      const { authorId } = req.params as { authorId: string };
      const { limit = 20, offset = 0 } = req.query as { limit?: number; offset?: number };
      
      const contents = await this.contentService.getContentsByAuthorId(authorId, limit, offset);
      
      res.send({ contents, pagination: { limit: Number(limit), offset: Number(offset) } });
    } catch (error) {
      res.status(500).send({ error: 'Internal Server Error' });
    }
  };

  private getContentsByPersonaId: RequestHandler = async (req, res) => {
    try {
      const { personaId } = req.params as { personaId: string };
      const { limit = 20, offset = 0 } = req.query as { limit?: number; offset?: number };
      
      const contents = await this.contentService.getContentsByPersonaId(personaId, limit, offset);
      
      res.send({ contents, pagination: { limit: Number(limit), offset: Number(offset) } });
    } catch (error) {
      res.status(500).send({ error: 'Internal Server Error' });
    }
  };

  private updateContent: RequestHandler = async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      const updateData = req.body as Partial<Content>;
      
      const content = await this.contentService.updateContent(id, updateData);
      
      if (!content) {
        res.status(404).send({ error: 'Content not found' });
        return;
      }
      
      res.send({ content });
    } catch (error) {
      if (error instanceof NotFoundError) {
        res.status(404).send({ error: error.message });
      } else if (error instanceof ValidationError) {
        res.status(400).send({ error: error.message });
      } else {
        res.status(500).send({ error: 'Internal Server Error' });
      }
    }
  };

  private deleteContent: RequestHandler = async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      
      const deleted = await this.contentService.deleteContent(id);
      
      if (!deleted) {
        res.status(404).send({ error: 'Content not found' });
        return;
      }
      
      res.send({ message: 'Content deleted successfully' });
    } catch (error) {
      res.status(500).send({ error: 'Internal Server Error' });
    }
  };

  // Collaborative content endpoints
  private addCollaborator: RequestHandler = async (req, res) => {
    try {
      const { id, userId } = req.params as { id: string; userId: string };
      
      const collaborativeContent = await this.contentService.addCollaborator(id, userId);
      
      if (!collaborativeContent) {
        res.status(404).send({ error: 'Collaborative content not found' });
        return;
      }
      
      res.send({ collaborativeContent });
    } catch (error) {
      if (error instanceof NotFoundError) {
        res.status(404).send({ error: error.message });
      } else {
        res.status(500).send({ error: 'Internal Server Error' });
      }
    }
  };

  private removeCollaborator: RequestHandler = async (req, res) => {
    try {
      const { id, userId } = req.params as { id: string; userId: string };
      
      const collaborativeContent = await this.contentService.removeCollaborator(id, userId);
      
      if (!collaborativeContent) {
        res.status(404).send({ error: 'Collaborative content not found' });
        return;
      }
      
      res.send({ collaborativeContent });
    } catch (error) {
      if (error instanceof NotFoundError) {
        res.status(404).send({ error: error.message });
      } else {
        res.status(500).send({ error: 'Internal Server Error' });
      }
    }
  };

  private getCollaborativeContentByBaseContentId: RequestHandler = async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      
      const collaborativeContent = await this.contentService.getCollaborativeContentByBaseContentId(id);
      
      if (!collaborativeContent) {
        res.status(404).send({ error: 'Collaborative content not found' });
        return;
      }
      
      res.send({ collaborativeContent });
    } catch (error) {
      res.status(500).send({ error: 'Internal Server Error' });
    }
  };

  // Interactive story endpoints
  private createInteractiveStory: RequestHandler = async (req, res) => {
    try {
      const storyData = req.body as Omit<InteractiveStory, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>;
      
      // Add author ID from auth context if not provided
      if (!storyData.authorId) {
        storyData.authorId = (req as any).user?.id || 'anonymous';
      }
      
      const story = await this.contentService.createInteractiveStory(storyData);
      
      res.status(201).send({ story });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).send({ error: error.message });
      } else {
        res.status(500).send({ error: 'Internal Server Error' });
      }
    }
  };

  private getInteractiveStoryById: RequestHandler = async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      
      const story = await this.contentService.getInteractiveStoryById(id);
      
      if (!story) {
        res.status(404).send({ error: 'Story not found' });
        return;
      }
      
      res.send({ story });
    } catch (error) {
      res.status(500).send({ error: 'Internal Server Error' });
    }
  };

  private addChapterToStory: RequestHandler = async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      const { contentId, sequence } = req.body as { contentId: string; sequence: number };
      
      const authorId = (req as any).user?.id || 'anonymous';
      const authorPersonaId = (req as any).user?.personaId || 'default';
      
      const chapter = await this.contentService.addChapterToStory(id, contentId, authorId, authorPersonaId, sequence);
      
      res.status(201).send({ chapter });
    } catch (error) {
      res.status(500).send({ error: 'Internal Server Error' });
    }
  };

  private getStoryChapters: RequestHandler = async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      
      const chapters = await this.contentService.getStoryChapters(id);
      
      res.send({ chapters });
    } catch (error) {
      res.status(500).send({ error: 'Internal Server Error' });
    }
  };

  private cleanupExpiredContent: RequestHandler = async (req, res) => {
    try {
      const deletedCount = await this.contentService.cleanupExpiredContent();
      
      res.send({ message: `Cleaned up ${deletedCount} expired contents`, deletedCount });
    } catch (error) {
      res.status(500).send({ error: 'Internal Server Error' });
    }
  };
}

// Import the InteractiveStory type here to avoid circular dependency issues
interface InteractiveStory {
  id: string;
  title: string;
  authorId: string;
  authorPersonaId: string;
  chapters: string[]; // Array of content IDs
  contributors: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}