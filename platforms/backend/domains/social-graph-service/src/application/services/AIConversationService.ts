import { ConversationStarter } from './SocialGraphService';

export interface AIConversationService {
  /**
   * Get AI-generated conversation starters for two users
   * @param fromUserId The ID of the user initiating the conversation
   * @param toUserId The ID of the user to connect with
   * @returns Array of conversation starter suggestions
   */
  getConversationStarters(
    fromUserId: string,
    toUserId: string
  ): Promise<ConversationStarter[]>;

  /**
   * Get personalized conversation starters based on user profiles and interests
   * @param fromUserId The ID of the user initiating the conversation
   * @param toUserId The ID of the user to connect with
   * @param fromUserInterests Interests of the first user
   * @param toUserInterests Interests of the second user
   * @returns Array of personalized conversation starter suggestions
   */
  getPersonalizedStarters(
    fromUserId: string,
    toUserId: string,
    fromUserInterests?: string[],
    toUserInterests?: string[]
  ): Promise<ConversationStarter[]>;

  /**
   * Analyze conversation history to suggest relevant follow-up topics
   * @param fromUserId The ID of the user initiating the conversation
   * @param toUserId The ID of the user to connect with
   * @param conversationHistory Previous conversation messages
   * @returns Array of follow-up conversation suggestions
   */
  getFollowUpSuggestions(
    fromUserId: string,
    toUserId: string,
    conversationHistory?: string[]
  ): Promise<ConversationStarter[]>;
}

export class AIConversationServiceImpl implements AIConversationService {
  async getConversationStarters(
    fromUserId: string,
    toUserId: string
  ): Promise<ConversationStarter[]> {
    // In a real implementation, this would call an AI service
    // For now, we'll return some sample conversation starters
    const now = new Date();
    
    return [
      {
        id: `cs_${Date.now()}_1`,
        text: `I noticed we both share an interest in technology. What got you interested in this field?`,
        category: 'common_interests',
        relevanceScore: 0.9,
        createdAt: now
      },
      {
        id: `cs_${Date.now()}_2`,
        text: `What projects are you currently working on that excite you the most?`,
        category: 'professional',
        relevanceScore: 0.8,
        createdAt: now
      },
      {
        id: `cs_${Date.now()}_3`,
        text: `I saw your recent post about sustainable practices. How do you incorporate sustainability in your work?`,
        category: 'recent_activity',
        relevanceScore: 0.7,
        createdAt: now
      }
    ];
  }

  async getPersonalizedStarters(
    fromUserId: string,
    toUserId: string,
    fromUserInterests: string[] = [],
    toUserInterests: string[] = []
  ): Promise<ConversationStarter[]> {
    // Find common interests to generate relevant conversation starters
    const commonInterests = fromUserInterests.filter(interest => 
      toUserInterests.includes(interest)
    );

    const now = new Date();
    const starters: ConversationStarter[] = [];

    if (commonInterests.length > 0) {
      // Generate starters based on common interests
      for (let i = 0; i < Math.min(commonInterests.length, 2); i++) {
        starters.push({
          id: `pcs_${Date.now()}_${i}`,
          text: `I noticed we both enjoy ${commonInterests[i]}. What's your favorite aspect of it?`,
          category: 'common_interests',
          relevanceScore: 0.9 - (i * 0.1),
          createdAt: now
        });
      }
    }

    // Add some general starters
    starters.push({
      id: `pcs_${Date.now()}_general1`,
      text: `What inspired you to join this platform?`,
      category: 'general',
      relevanceScore: 0.7,
      createdAt: now
    });

    starters.push({
      id: `pcs_${Date.now()}_general2`,
      text: `What are you looking to get out of connecting with others here?`,
      category: 'goals',
      relevanceScore: 0.65,
      createdAt: now
    });

    return starters;
  }

  async getFollowUpSuggestions(
    fromUserId: string,
    toUserId: string,
    conversationHistory: string[] = []
  ): Promise<ConversationStarter[]> {
    // In a real implementation, this would analyze the conversation history
    // For now, we'll return some follow-up conversation starters
    const now = new Date();
    
    return [
      {
        id: `fus_${Date.now()}_1`,
        text: `That's really interesting! Could you tell me more about that?`,
        category: 'follow_up',
        relevanceScore: 0.85,
        createdAt: now
      },
      {
        id: `fus_${Date.now()}_2`,
        text: `How long have you been involved in this area?`,
        category: 'elaboration',
        relevanceScore: 0.8,
        createdAt: now
      },
      {
        id: `fus_${Date.now()}_3`,
        text: `What's the most challenging aspect of this for you?`,
        category: 'deepening',
        relevanceScore: 0.75,
        createdAt: now
      }
    ];
  }
}