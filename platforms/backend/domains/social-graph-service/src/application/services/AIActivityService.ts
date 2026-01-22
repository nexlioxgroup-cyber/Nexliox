import { ActivityPrompt } from './SocialGraphService';

export interface AIActivityService {
  /**
   * Get AI-generated shared activity prompts for two users
   * @param fromUserId The ID of the user initiating the activity
   * @param toUserId The ID of the user to engage with
   * @returns Array of shared activity prompts
   */
  getSharedActivityPrompts(
    fromUserId: string,
    toUserId: string
  ): Promise<ActivityPrompt[]>;

  /**
   * Get personalized activity prompts based on user interests
   * @param fromUserId The ID of the user initiating the activity
   * @param toUserId The ID of the user to engage with
   * @param fromUserInterests Interests of the first user
   * @param toUserInterests Interests of the second user
   * @returns Array of personalized activity prompts
   */
  getPersonalizedActivityPrompts(
    fromUserId: string,
    toUserId: string,
    fromUserInterests?: string[],
    toUserInterests?: string[]
  ): Promise<ActivityPrompt[]>;

  /**
   * Create a custom activity prompt
   * @param title Title of the activity
   * @param description Description of the activity
   * @param category Category of the activity
   * @param suggestedTime Suggested time duration for the activity
   * @param duration Actual duration of the activity
   * @param creatorId ID of the user creating the activity
   * @param metadata Additional metadata for the activity
   * @returns Created activity prompt
   */
  createActivityPrompt(
    title: string,
    description: string,
    category: string,
    suggestedTime: string,
    duration: string,
    creatorId: string,
    metadata?: Record<string, any>
  ): Promise<ActivityPrompt>;

  /**
   * Get trending activity prompts
   * @param limit Maximum number of trending prompts to return
   * @returns Array of trending activity prompts
   */
  getTrendingActivityPrompts(limit?: number): Promise<ActivityPrompt[]>;
}

export class AIActivityServiceImpl implements AIActivityService {
  private activities: ActivityPrompt[] = [];
  private activityUsage: Map<string, number> = new Map();

  async getSharedActivityPrompts(
    fromUserId: string,
    toUserId: string
  ): Promise<ActivityPrompt[]> {
    // In a real implementation, this would call an AI service to generate personalized prompts
    // For now, we'll return some sample activity prompts
    
    const now = new Date();
    
    return [
      {
        id: `ap_${Date.now()}_1`,
        title: 'Collaborative Project Brainstorm',
        description: 'Spend 30 minutes brainstorming ideas for a new project together',
        category: 'collaboration',
        suggestedTime: '30 minutes',
        duration: '30 minutes',
        relevanceScore: 0.9,
        createdAt: now,
        metadata: { type: 'brainstorm', participants: [fromUserId, toUserId] }
      },
      {
        id: `ap_${Date.now()}_2`,
        title: 'Industry Article Discussion',
        description: 'Read and discuss an interesting article related to your field',
        category: 'learning',
        suggestedTime: '20 minutes',
        duration: '20-30 minutes',
        relevanceScore: 0.85,
        createdAt: now,
        metadata: { type: 'discussion', participants: [fromUserId, toUserId] }
      },
      {
        id: `ap_${Date.now()}_3`,
        title: 'Skill Sharing Session',
        description: 'Share a skill or knowledge area with each other',
        category: 'development',
        suggestedTime: '45 minutes',
        duration: '30-60 minutes',
        relevanceScore: 0.8,
        createdAt: now,
        metadata: { type: 'skill_share', participants: [fromUserId, toUserId] }
      }
    ];
  }

  async getPersonalizedActivityPrompts(
    fromUserId: string,
    toUserId: string,
    fromUserInterests: string[] = [],
    toUserInterests: string[] = []
  ): Promise<ActivityPrompt[]> {
    // Find common interests to generate relevant activity prompts
    const commonInterests = fromUserInterests.filter(interest => 
      toUserInterests.includes(interest)
    );

    const now = new Date();
    const prompts: ActivityPrompt[] = [];

    if (commonInterests.length > 0) {
      // Generate prompts based on common interests
      for (let i = 0; i < Math.min(commonInterests.length, 2); i++) {
        const interest = commonInterests[i];
        prompts.push({
          id: `pap_${Date.now()}_${i}`,
          title: `Explore ${interest} Together`,
          description: `Spend time exploring and discussing ${interest} as a shared interest`,
          category: 'common_interests',
          suggestedTime: '30 minutes',
          duration: '20-40 minutes',
          relevanceScore: 0.9 - (i * 0.1),
          createdAt: now,
          metadata: { 
            type: 'common_interest', 
            interest,
            participants: [fromUserId, toUserId] 
          }
        });
      }
    }

    // Add some general prompts
    prompts.push({
      id: `pap_${Date.now()}_general1`,
      title: 'Virtual Coffee Chat',
      description: 'Take a break and have a casual conversation over virtual coffee',
      category: 'social',
      suggestedTime: '15-30 minutes',
      duration: '15-30 minutes',
      relevanceScore: 0.75,
      createdAt: now,
      metadata: { 
        type: 'casual', 
        participants: [fromUserId, toUserId] 
      }
    });

    prompts.push({
      id: `pap_${Date.now()}_general2`,
      title: 'Goal Setting Session',
      description: 'Set mutual goals or support each other in achieving individual goals',
      category: 'personal_development',
      suggestedTime: '45 minutes',
      duration: '30-60 minutes',
      relevanceScore: 0.7,
      createdAt: now,
      metadata: { 
        type: 'goal_setting', 
        participants: [fromUserId, toUserId] 
      }
    });

    return prompts;
  }

  async createActivityPrompt(
    title: string,
    description: string,
    category: string,
    suggestedTime: string,
    duration: string,
    creatorId: string,
    metadata?: Record<string, any>
  ): Promise<ActivityPrompt> {
    const newPrompt: ActivityPrompt = {
      id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      description,
      category,
      suggestedTime,
      duration,
      relevanceScore: 0.8, // Default relevance for new activities
      createdAt: new Date(),
      metadata: { ...metadata, creatorId }
    };

    this.activities.push(newPrompt);
    this.activityUsage.set(newPrompt.id, 0); // Initialize usage count
    
    return newPrompt;
  }

  async getTrendingActivityPrompts(limit: number = 5): Promise<ActivityPrompt[]> {
    // Sort activities by usage count and relevance score
    const sortedActivities = [...this.activities]
      .sort((a, b) => {
        const usageA = this.activityUsage.get(a.id) || 0;
        const usageB = this.activityUsage.get(b.id) || 0;
        
        // Prioritize by usage count first, then by relevance score
        if (usageB !== usageA) {
          return usageB - usageA;
        }
        return b.relevanceScore - a.relevanceScore;
      })
      .slice(0, limit);

    return sortedActivities;
  }
}