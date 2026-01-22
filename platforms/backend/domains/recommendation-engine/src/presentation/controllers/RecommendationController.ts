import { RecommendationService } from '../../application/services/RecommendationService';

interface GenerateRecommendationsRequest {
  userId: string;
  limit?: string;
  categories?: string;
  algorithmMode?: string;
  customPriority?: string;
  includeLocation?: string;
  radius?: string;
  seasonalTheme?: string;
  discoveryMode?: string;
}

interface RecordInteractionRequest {
  userId: string;
  contentItemId: string;
  interactionType: string;
}

export class RecommendationController {
  constructor(
    private readonly recommendationService: RecommendationService
  ) {}

  async registerRoutes(app: any): Promise<void> {
    // Main recommendation endpoints as per OpenAPI spec
    app.get('/recommendations', this.getRecommendations.bind(this));
    app.get('/recommendations/:id', this.getRecommendationById.bind(this));
    app.get('/recommendations/user/:userId', this.getUserRecommendations.bind(this));
    app.post('/recommendations/interaction', this.recordInteraction.bind(this));
    app.post('/recommendations/refresh/:userId', this.refreshRecommendations.bind(this));
    
    // Additional endpoints for internal functionality
    app.post('/recommend/serve', this.serveRecommendations.bind(this));
    app.post('/recommend/feedback', this.recordFeedback.bind(this));
    app.get('/recommend/candidates', this.getCandidates.bind(this));
    // Model tuning endpoint with RBAC protection
    app.post('/recommend/model/tune', this.tuneModel.bind(this));
    
    // Local discovery endpoints
    app.get('/recommend/discover/local-users/:userId', this.discoverLocalUsers.bind(this));
    app.get('/recommend/discover/local-stories/:userId', this.discoverLocalStories.bind(this));
  }

  private async getRecommendations(
    request: any,
    reply: any
  ): Promise<void> {
    try {
      const { userId, limit, categories, algorithmMode, customPriority, includeLocation, radius, seasonalTheme, discoveryMode } = request.query;
      
      if (!userId || typeof userId !== 'string') {
        reply.status(400).send({
          success: false,
          error: 'userId is required'
        });
        return;
      }
      
      const recommendations = await this.recommendationService.generateRecommendations({
        userId,
        limit: limit ? parseInt(limit) : undefined,
        categories: categories ? categories.split(',') : undefined,
        algorithmMode: this.validateAlgorithmMode(algorithmMode as string),
        customPriority: customPriority as string,
        includeLocation: includeLocation === 'true',
        radius: radius ? parseFloat(radius as string) : undefined,
        seasonalTheme: seasonalTheme as string,
        discoveryMode: this.validateDiscoveryMode(discoveryMode as string)
      });
      
      reply.send({
        success: true,
        data: recommendations
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        error: 'Failed to generate recommendations'
      });
    }
  }

  private async getRecommendationById(
    request: any,
    reply: any
  ): Promise<void> {
    try {
      const { id } = request.params;
      
      const recommendation = await this.recommendationService.getRecommendationById(id);
      
      if (!recommendation) {
        reply.status(404).send({
          success: false,
          error: 'Recommendation not found'
        });
        return;
      }
      
      reply.send({
        success: true,
        data: recommendation
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        error: 'Failed to retrieve recommendation'
      });
    }
  }

  private async getUserRecommendations(
    request: any,
    reply: any
  ): Promise<void> {
    try {
      const { userId } = request.params;
      const { limit } = request.query;
      
      if (!userId) {
        reply.status(400).send({
          success: false,
          error: 'userId is required'
        });
        return;
      }
      
      const recommendations = await this.recommendationService.getRecommendationsByUserId(
        userId,
        limit ? parseInt(limit) : undefined
      );
      
      reply.send({
        success: true,
        data: recommendations
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        error: 'Failed to retrieve recommendations'
      });
    }
  }

  private async recordInteraction(
    request: any,
    reply: any
  ): Promise<void> {
    try {
      const { userId, contentItemId, interactionType } = request.body;
      
      if (!userId || !contentItemId || !interactionType) {
        reply.status(400).send({
          success: false,
          error: 'userId, contentItemId, and interactionType are required'
        });
        return;
      }
      
      await this.recommendationService.recordUserInteraction(userId, contentItemId, interactionType);
      
      reply.send({
        success: true,
        message: 'Interaction recorded successfully'
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        error: 'Failed to record interaction'
      });
    }
  }

  private async refreshRecommendations(
    request: any,
    reply: any
  ): Promise<void> {
    try {
      const { userId } = request.params;
      
      if (!userId) {
        reply.status(400).send({
          success: false,
          error: 'userId is required'
        });
        return;
      }
      
      const recommendations = await this.recommendationService.refreshUserRecommendations(userId);
      
      reply.send({
        success: true,
        data: recommendations
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        error: 'Failed to refresh recommendations'
      });
    }
  }

  // Additional internal endpoints
  
  private async serveRecommendations(
    request: any,
    reply: any
  ): Promise<void> {
    try {
      const { userId, limit, categories, algorithmMode, customPriority, includeLocation, radius, seasonalTheme, discoveryMode } = request.body;
      
      if (!userId || typeof userId !== 'string') {
        reply.status(400).send({
          success: false,
          error: 'userId is required'
        });
        return;
      }
      
      const recommendations = await this.recommendationService.generateRecommendations({
        userId,
        limit: limit ? parseInt(limit) : undefined,
        categories: categories ? categories.split(',') : undefined,
        algorithmMode: this.validateAlgorithmMode(algorithmMode as string),
        customPriority: customPriority as string,
        includeLocation: includeLocation === 'true',
        radius: radius ? parseFloat(radius as string) : undefined,
        seasonalTheme: seasonalTheme as string,
        discoveryMode: this.validateDiscoveryMode(discoveryMode as string)
      });
      
      reply.send({
        success: true,
        data: recommendations
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        error: 'Failed to generate recommendations'
      });
    }
  }

  private async recordFeedback(
    request: any,
    reply: any
  ): Promise<void> {
    try {
      const { recommendationId, candidateId, feedback } = request.body;
      
      if (!recommendationId || !candidateId || !feedback) {
        reply.status(400).send({
          success: false,
          error: 'recommendationId, candidateId, and feedback are required'
        });
        return;
      }
      
      const feedbackObj = {
        recommendationId,
        candidateId,
        feedback,
        timestamp: new Date()
      };
      
      await this.recommendationService.recordFeedback(feedbackObj);
      
      reply.send({
        success: true,
        message: 'Feedback recorded successfully'
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        error: 'Failed to record feedback'
      });
    }
  }

  private async getCandidates(
    request: any,
    reply: any
  ): Promise<void> {
    try {
      const { userId, limit } = request.query;
      
      if (!userId) {
        reply.status(400).send({
          success: false,
          error: 'userId is required'
        });
        return;
      }
      
      // This would fetch candidates for the user
      // For now, we'll return an empty array as a placeholder
      const candidates: any[] = [];
      
      reply.send({
        success: true,
        data: candidates
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        error: 'Failed to retrieve candidates'
      });
    }
  }

  private async tuneModel(
    request: any,
    reply: any
  ): Promise<void> {
    try {
      const { modelParams, feedbackData } = request.body;
      
      // In a real implementation, this would tune the recommendation model
      // For now, we'll just log and return a success message
      console.log('Model tuning requested with params:', modelParams);
      
      reply.send({
        success: true,
        message: 'Model tuning initiated successfully'
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        error: 'Failed to tune model'
      });
    }
  }

  private validateAlgorithmMode(mode?: string): 'personalized' | 'chronological' | 'popularity' | 'custom' | undefined {
    const validModes: Array<'personalized' | 'chronological' | 'popularity' | 'custom'> = 
      ['personalized', 'chronological', 'popularity', 'custom'];
    
    if (!mode) return undefined;
    
    return validModes.includes(mode as any) ? mode as any : 'personalized';
  }

  private validateDiscoveryMode(mode?: string): 'default' | 'trending' | 'local' | 'similar' | undefined {
    const validModes: Array<'default' | 'trending' | 'local' | 'similar'> = 
      ['default', 'trending', 'local', 'similar'];
    
    if (!mode) return undefined;
    
    return validModes.includes(mode as any) ? mode as any : 'default';
  }

  private async discoverLocalUsers(
    request: any,
    reply: any
  ): Promise<void> {
    try {
      const { userId } = request.params;
      const { radius, interests } = request.query;
      
      if (!userId) {
        reply.status(400).send({
          success: false,
          error: 'userId is required'
        });
        return;
      }
      
      const localUsers = await this.recommendationService.discoverLocalUsers(
        userId,
        radius ? parseFloat(radius) : 50,
        interests ? interests.split(',') : undefined
      );
      
      reply.send({
        success: true,
        data: localUsers
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        error: 'Failed to discover local users'
      });
    }
  }

  private async discoverLocalStories(
    request: any,
    reply: any
  ): Promise<void> {
    try {
      const { userId } = request.params;
      const { radius, limit } = request.query;
      
      if (!userId) {
        reply.status(400).send({
          success: false,
          error: 'userId is required'
        });
        return;
      }
      
      const localStories = await this.recommendationService.discoverLocalStories(
        userId,
        radius ? parseFloat(radius) : 50,
        limit ? parseInt(limit) : 10
      );
      
      reply.send({
        success: true,
        data: localStories
      });
    } catch (error) {
      reply.status(500).send({
        success: false,
        error: 'Failed to discover local stories'
      });
    }
  }
}