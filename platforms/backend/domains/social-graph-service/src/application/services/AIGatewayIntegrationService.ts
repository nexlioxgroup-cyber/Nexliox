import { ConversationStarter, MeetupSuggestion, ActivityPrompt } from './SocialGraphService';

export interface AIGatewayRequest {
  userId: string;
  targetUserId?: string;
  context: string;
  parameters?: Record<string, any>;
}

export interface AIGatewayResponse {
  success: boolean;
  data: any;
  metadata?: Record<string, any>;
}

export interface AIGatewayIntegrationService {
  /**
   * Get AI-generated conversation starters
   * @param userId The ID of the user requesting starters
   * @param targetUserId The ID of the target user
   * @returns Array of conversation starters
   */
  getConversationStarters(userId: string, targetUserId: string): Promise<ConversationStarter[]>;

  /**
   * Get AI-generated meetup suggestions
   * @param userId The ID of the user requesting suggestions
   * @param location Optional location for localized suggestions
   * @param interests Optional interests for personalized suggestions
   * @returns Array of meetup suggestions
   */
  getMeetupSuggestions(userId: string, location?: { latitude: number, longitude: number }, interests?: string[]): Promise<MeetupSuggestion[]>;

  /**
   * Get AI-generated shared activity prompts
   * @param userId The ID of the user requesting prompts
   * @param targetUserId The ID of the target user
   * @returns Array of activity prompts
   */
  getSharedActivityPrompts(userId: string, targetUserId: string): Promise<ActivityPrompt[]>;

  /**
   * Get AI-generated personalized content based on context
   * @param request The AI request with context and parameters
   * @returns AI-generated content response
   */
  getAIContent(request: AIGatewayRequest): Promise<AIGatewayResponse>;
}

export class AIGatewayIntegrationServiceImpl implements AIGatewayIntegrationService {
  private readonly aiGatewayUrl: string;
  private readonly apiKey: string;

  constructor(aiGatewayUrl?: string, apiKey?: string) {
    this.aiGatewayUrl = aiGatewayUrl || process.env.AI_GATEWAY_URL || 'http://ai-gateway:3000';
    this.apiKey = apiKey || process.env.AI_GATEWAY_API_KEY || '';
  }

  async getConversationStarters(userId: string, targetUserId: string): Promise<ConversationStarter[]> {
    // In a real implementation, this would call the AI gateway API
    // For now, we'll return some sample conversation starters
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const now = new Date();
    
    return [
      {
        id: `ai_cs_${Date.now()}_1`,
        text: `I noticed we both share an interest in technology. What got you interested in this field?`,
        category: 'common_interests',
        relevanceScore: 0.9,
        createdAt: now
      },
      {
        id: `ai_cs_${Date.now()}_2`,
        text: `What projects are you currently working on that excite you the most?`,
        category: 'professional',
        relevanceScore: 0.8,
        createdAt: now
      },
      {
        id: `ai_cs_${Date.now()}_3`,
        text: `I saw your recent post about sustainable practices. How do you incorporate sustainability in your work?`,
        category: 'recent_activity',
        relevanceScore: 0.7,
        createdAt: now
      }
    ];
  }

  async getMeetupSuggestions(userId: string, location?: { latitude: number, longitude: number }, interests?: string[]): Promise<MeetupSuggestion[]> {
    // In a real implementation, this would call the AI gateway API
    // For now, we'll return some sample meetup suggestions
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 250));
    
    const now = new Date();
    const baseLocation = location || { latitude: 37.7749, longitude: -122.4194 };
    
    return [
      {
        id: `ai_ms_${Date.now()}_1`,
        title: 'Tech Innovation Meetup',
        description: 'Discuss the latest trends in tech and innovation',
        location: {
          latitude: baseLocation.latitude,
          longitude: baseLocation.longitude,
          name: 'Downtown Community Center'
        },
        timeSuggestion: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        category: 'technology',
        participants: [],
        maxParticipants: 20,
        relevanceScore: 0.85,
        createdAt: now,
        metadata: { interests: interests || [] }
      },
      {
        id: `ai_ms_${Date.now()}_2`,
        title: 'Sustainable Practices Workshop',
        description: 'Learn about sustainable practices in your industry',
        location: {
          latitude: baseLocation.latitude,
          longitude: baseLocation.longitude,
          name: 'Green Innovation Hub'
        },
        timeSuggestion: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        category: 'sustainability',
        participants: [],
        maxParticipants: 15,
        relevanceScore: 0.78,
        createdAt: now,
        metadata: { interests: interests || [] }
      }
    ];
  }

  async getSharedActivityPrompts(userId: string, targetUserId: string): Promise<ActivityPrompt[]> {
    // In a real implementation, this would call the AI gateway API
    // For now, we'll return some sample activity prompts
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 180));
    
    const now = new Date();
    
    return [
      {
        id: `ai_ap_${Date.now()}_1`,
        title: 'Collaborative Project Brainstorm',
        description: 'Spend 30 minutes brainstorming ideas for a new project together',
        category: 'collaboration',
        suggestedTime: '30 minutes',
        duration: '30 minutes',
        relevanceScore: 0.9,
        createdAt: now,
        metadata: { type: 'brainstorm', participants: [userId, targetUserId] }
      },
      {
        id: `ai_ap_${Date.now()}_2`,
        title: 'Industry Article Discussion',
        description: 'Read and discuss an interesting article related to your field',
        category: 'learning',
        suggestedTime: '20 minutes',
        duration: '20-30 minutes',
        relevanceScore: 0.85,
        createdAt: now,
        metadata: { type: 'discussion', participants: [userId, targetUserId] }
      },
      {
        id: `ai_ap_${Date.now()}_3`,
        title: 'Skill Sharing Session',
        description: 'Share a skill or knowledge area with each other',
        category: 'development',
        suggestedTime: '45 minutes',
        duration: '30-60 minutes',
        relevanceScore: 0.8,
        createdAt: now,
        metadata: { type: 'skill_share', participants: [userId, targetUserId] }
      }
    ];
  }

  async getAIContent(request: AIGatewayRequest): Promise<AIGatewayResponse> {
    // In a real implementation, this would call the AI gateway API
    // For now, we'll return a sample response based on context
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 150));
    
    switch (request.context) {
      case 'conversation_starters':
        return {
          success: true,
          data: await this.getConversationStarters(request.userId, request.targetUserId || ''),
          metadata: { source: 'ai_gateway', context: request.context }
        };
      case 'meetup_suggestions':
        return {
          success: true,
          data: await this.getMeetupSuggestions(request.userId, request.parameters?.location, request.parameters?.interests),
          metadata: { source: 'ai_gateway', context: request.context }
        };
      case 'activity_prompts':
        return {
          success: true,
          data: await this.getSharedActivityPrompts(request.userId, request.targetUserId || ''),
          metadata: { source: 'ai_gateway', context: request.context }
        };
      default:
        return {
          success: false,
          data: null,
          metadata: { error: 'Unknown context', source: 'ai_gateway' }
        };
    }
  }
}