import { RedisClient } from '../../infrastructure/redis-client';
import { AIGatewayClient } from '../../infrastructure/services/AIGatewayClient';

export interface MoodInferenceData {
  userId: string;
  interactionPatterns: {
    scrollSpeed: number;
    dwellTime: number;
    interactionType: string;
    contentSelection: string;
    timestamp: Date;
  }[];
  typingBehavior: {
    speed: number;
    pauses: number;
    corrections: number;
    timestamp: Date;
  }[];
  contentEngagement: {
    liked: string[];
    commented: string[];
    shared: string[];
    timestamp: Date;
  }[];
  biometricData?: {
    heartRate?: number;
    activityLevel?: number;
  };
}

export enum MoodType {
  BORED = 'bored',
  STRESSED = 'stressed',
  CURIOUS = 'curious',
  NEUTRAL = 'neutral',
}

export interface MoodInferenceResult {
  mood: MoodType;
  confidence: number; // 0-100
  timestamp: Date;
}

export class MoodInferenceService {
  private previousMoodResults: Map<string, MoodType> = new Map();
  
  constructor(
    private readonly redisClient: RedisClient,
    private readonly aiGatewayClient?: AIGatewayClient
  ) {}

  /**
   * Infer user mood based on interaction patterns, typing behavior, and content selection
   * Implements FR-MF1: Mood Inference
   */
  async inferMood(userId: string): Promise<MoodInferenceResult> {
    // Get user interaction data from Redis
    const interactionData = await this.getUserInteractionData(userId);
    
    // Calculate mood based on patterns
    const mood = await this.calculateMood(interactionData);
    
    // Check if mood has changed since last inference
    const previousMood = this.previousMoodResults.get(userId);
    const moodChanged = previousMood !== mood.mood;
    
    // Store result in Redis for caching
    await this.storeMoodResult(userId, mood);
    
    // Update the previous mood result
    this.previousMoodResults.set(userId, mood.mood);
    
    // If mood has changed, trigger feed update (FR-MF6: Near-Real-Time Updates)
    if (moodChanged) {
      try {
        // Schedule feed refresh for the user - this would be implemented by the calling service
        console.log(`Mood changed for user ${userId} from ${previousMood} to ${mood.mood}, triggering feed refresh`);
        // In a real implementation, we would call a method to refresh the user's feed
      } catch (error) {
        console.error(`Error during mood change processing for user ${userId}:`, error);
      }
    }
    
    return mood;
  }

  /**
   * Calculate mood based on interaction patterns
   * Implements FR-MF2: Mood Classification
   */
  private async calculateMood(interactionData: MoodInferenceData): Promise<MoodInferenceResult> {
    // Bored mood indicators: slow scrolling, short dwell time, repetitive content selection
    let boredScore = 0;
    let stressedScore = 0;
    let curiousScore = 0;
    let neutralScore = 0;
    
    // Analyze interaction patterns
    if (interactionData.interactionPatterns.length > 0) {
      const avgScrollSpeed = interactionData.interactionPatterns.reduce((sum, pattern) => sum + pattern.scrollSpeed, 0) / interactionData.interactionPatterns.length;
      const avgDwellTime = interactionData.interactionPatterns.reduce((sum, pattern) => sum + pattern.dwellTime, 0) / interactionData.interactionPatterns.length;
      
      // High scroll speed with low dwell time suggests boredom
      if (avgScrollSpeed > 100 && avgDwellTime < 2000) {
        boredScore += 30;
      }
      
      // Low scroll speed with high dwell time suggests curiosity
      if (avgScrollSpeed < 50 && avgDwellTime > 5000) {
        curiousScore += 30;
      }
      
      // High dwell time on content with few interactions suggests stress or deep focus
      if (avgDwellTime > 8000 && interactionData.contentEngagement.length < 2) {
        stressedScore += 25;
      }
      
      // Moderate values suggest neutral mood
      if (avgScrollSpeed >= 50 && avgScrollSpeed <= 100 && avgDwellTime >= 2000 && avgDwellTime <= 5000) {
        neutralScore += 20;
      }
    }
    
    // Analyze typing behavior
    if (interactionData.typingBehavior.length > 0) {
      const avgTypingSpeed = interactionData.typingBehavior.reduce((sum, behavior) => sum + behavior.speed, 0) / interactionData.typingBehavior.length;
      const avgPauses = interactionData.typingBehavior.reduce((sum, behavior) => sum + behavior.pauses, 0) / interactionData.typingBehavior.length;
      const avgCorrections = interactionData.typingBehavior.reduce((sum, behavior) => sum + behavior.corrections, 0) / interactionData.typingBehavior.length;
      
      // Slow typing with many pauses and corrections suggests stress
      if (avgTypingSpeed < 100 && avgPauses > 3 && avgCorrections > 2) {
        stressedScore += 25;
      }
      
      // Fast typing with few corrections suggests engagement/curiosity
      if (avgTypingSpeed > 200 && avgCorrections < 1) {
        curiousScore += 20;
      }
      
      // Moderate typing behavior suggests neutral mood
      if (avgTypingSpeed >= 100 && avgTypingSpeed <= 150 && avgPauses <= 2 && avgCorrections <= 1) {
        neutralScore += 15;
      }
    }
    
    // Analyze content engagement
    if (interactionData.contentEngagement.length > 0) {
      const engagement = interactionData.contentEngagement[interactionData.contentEngagement.length - 1]; // Latest engagement
      
      // High engagement (likes, comments, shares) suggests curiosity or positive mood
      if (engagement.liked.length > 5 || engagement.commented.length > 2 || engagement.shared.length > 1) {
        curiousScore += 20;
      }
      
      // Moderate engagement suggests neutral mood
      if (engagement.liked.length <= 2 && engagement.commented.length <= 1 && engagement.shared.length <= 1) {
        neutralScore += 15;
      }
    }
    
    // If AI Gateway client is available, enhance mood calculation with AI analysis
    if (this.aiGatewayClient) {
      try {
        // Prepare interaction data for AI analysis
        const aiInput = {
          userId: interactionData.userId,
          interactionPatterns: interactionData.interactionPatterns,
          typingBehavior: interactionData.typingBehavior,
          contentEngagement: interactionData.contentEngagement,
        };
        
        // Send to AI Gateway for mood analysis
        const aiResponse = await this.aiGatewayClient.moderateContent(JSON.stringify(aiInput));
        
        // Adjust scores based on AI analysis
        // In a real implementation, the AI Gateway would return mood-specific scores
        // For now, we'll use the confidence score to adjust our calculations
        if (aiResponse.confidence > 0.7) { // High confidence in AI analysis
          // Apply AI adjustments to scores
          // This is a simplified implementation - in reality, AI would return mood-specific scores
          boredScore = Math.min(100, boredScore * (1 + (aiResponse.score || 0.1)));
          stressedScore = Math.min(100, stressedScore * (1 + (aiResponse.score || 0.1)));
          curiousScore = Math.min(100, curiousScore * (1 + (aiResponse.score || 0.1)));
          neutralScore = Math.min(100, neutralScore * (1 + (aiResponse.score || 0.1)));
        }
      } catch (error) {
        console.warn('AI Gateway mood analysis failed, using local calculation:', error);
      }
    }
    
    // Determine mood based on scores
    const totalScore = boredScore + stressedScore + curiousScore + neutralScore;
    if (totalScore === 0) {
      return {
        mood: MoodType.NEUTRAL,
        confidence: 50,
        timestamp: new Date(),
      };
    }
    
    // Normalize scores to 0-100 range
    const boredConfidence = Math.min(100, Math.round((boredScore / totalScore) * 100));
    const stressedConfidence = Math.min(100, Math.round((stressedScore / totalScore) * 100));
    const curiousConfidence = Math.min(100, Math.round((curiousScore / totalScore) * 100));
    const neutralConfidence = Math.min(100, Math.round((neutralScore / totalScore) * 100));
    
    // Determine mood with highest confidence
    const maxConfidence = Math.max(boredConfidence, stressedConfidence, curiousConfidence, neutralConfidence);
    
    if (maxConfidence === boredConfidence) {
      return {
        mood: MoodType.BORED,
        confidence: boredConfidence,
        timestamp: new Date(),
      };
    } else if (maxConfidence === stressedConfidence) {
      return {
        mood: MoodType.STRESSED,
        confidence: stressedConfidence,
        timestamp: new Date(),
      };
    } else if (maxConfidence === curiousConfidence) {
      return {
        mood: MoodType.CURIOUS,
        confidence: curiousConfidence,
        timestamp: new Date(),
      };
    } else {
      return {
        mood: MoodType.NEUTRAL,
        confidence: neutralConfidence,
        timestamp: new Date(),
      };
    }
  }

  /**
   * Get user interaction data from Redis
   */
  private async getUserInteractionData(userId: string): Promise<MoodInferenceData> {
    // Get interaction patterns
    const interactionPatternKey = `user_interaction_patterns:${userId}`;
    const interactionPatterns: any[] = [];
    try {
      const patternsData = await this.redisClient.get(interactionPatternKey);
      if (patternsData) {
        interactionPatterns.push(...JSON.parse(patternsData));
      }
    } catch (error) {
      console.warn(`Failed to get interaction patterns for user ${userId}:`, error);
    }

    // Get typing behavior
    const typingBehaviorKey = `user_typing_behavior:${userId}`;
    const typingBehavior: any[] = [];
    try {
      const typingData = await this.redisClient.get(typingBehaviorKey);
      if (typingData) {
        typingBehavior.push(...JSON.parse(typingData));
      }
    } catch (error) {
      console.warn(`Failed to get typing behavior for user ${userId}:`, error);
    }

    // Get content engagement
    const contentEngagementKey = `user_content_engagement:${userId}`;
    const contentEngagement: any[] = [];
    try {
      const engagementData = await this.redisClient.get(contentEngagementKey);
      if (engagementData) {
        contentEngagement.push(...JSON.parse(engagementData));
      }
    } catch (error) {
      console.warn(`Failed to get content engagement for user ${userId}:`, error);
    }

    return {
      userId,
      interactionPatterns,
      typingBehavior,
      contentEngagement,
    };
  }

  /**
   * Store mood result in Redis
   */
  private async storeMoodResult(userId: string, moodResult: MoodInferenceResult): Promise<void> {
    try {
      const moodResultKey = `user_mood_result:${userId}`;
      await this.redisClient.set(moodResultKey, JSON.stringify(moodResult), 300); // 5 minutes expiry
    } catch (error) {
      console.warn(`Failed to store mood result for user ${userId}:`, error);
    }
  }

  /**
   * Update user interaction data
   */
  async updateUserInteractionData(userId: string, interactionData: Partial<MoodInferenceData>): Promise<void> {
    // Update interaction patterns
    if (interactionData.interactionPatterns && interactionData.interactionPatterns.length > 0) {
      const interactionPatternKey = `user_interaction_patterns:${userId}`;
      try {
        let existingPatterns: any[] = [];
        const existingData = await this.redisClient.get(interactionPatternKey);
        if (existingData) {
          existingPatterns = JSON.parse(existingData);
        }
        
        // Keep only last 50 interaction patterns to avoid memory issues
        const allPatterns = [...existingPatterns, ...interactionData.interactionPatterns];
        const limitedPatterns = allPatterns.slice(-50);
        
        await this.redisClient.set(interactionPatternKey, JSON.stringify(limitedPatterns), 3600); // 1 hour expiry
      } catch (error) {
        console.warn(`Failed to update interaction patterns for user ${userId}:`, error);
      }
    }

    // Update typing behavior
    if (interactionData.typingBehavior && interactionData.typingBehavior.length > 0) {
      const typingBehaviorKey = `user_typing_behavior:${userId}`;
      try {
        let existingBehavior: any[] = [];
        const existingData = await this.redisClient.get(typingBehaviorKey);
        if (existingData) {
          existingBehavior = JSON.parse(existingData);
        }
        
        // Keep only last 50 typing behavior records
        const allBehavior = [...existingBehavior, ...interactionData.typingBehavior];
        const limitedBehavior = allBehavior.slice(-50);
        
        await this.redisClient.set(typingBehaviorKey, JSON.stringify(limitedBehavior), 3600); // 1 hour expiry
      } catch (error) {
        console.warn(`Failed to update typing behavior for user ${userId}:`, error);
      }
    }

    // Update content engagement
    if (interactionData.contentEngagement && interactionData.contentEngagement.length > 0) {
      const contentEngagementKey = `user_content_engagement:${userId}`;
      try {
        let existingEngagement: any[] = [];
        const existingData = await this.redisClient.get(contentEngagementKey);
        if (existingData) {
          existingEngagement = JSON.parse(existingData);
        }
        
        // Keep only last 50 engagement records
        const allEngagement = [...existingEngagement, ...interactionData.contentEngagement];
        const limitedEngagement = allEngagement.slice(-50);
        
        await this.redisClient.set(contentEngagementKey, JSON.stringify(limitedEngagement), 3600); // 1 hour expiry
      } catch (error) {
        console.warn(`Failed to update content engagement for user ${userId}:`, error);
      }
    }
  }

  /**
   * Get cached mood result
   */
  async getCachedMoodResult(userId: string): Promise<MoodInferenceResult | null> {
    try {
      const moodResultKey = `user_mood_result:${userId}`;
      const cachedResult = await this.redisClient.get(moodResultKey);
      if (cachedResult) {
        return JSON.parse(cachedResult);
      }
    } catch (error) {
      console.warn(`Failed to get cached mood result for user ${userId}:`, error);
    }
    
    return null;
  }

  /**
   * Manually override user mood (for FR-MF7: Manual Mood Override)
   */
  async overrideUserMood(userId: string, mood: MoodType): Promise<void> {
    const moodOverrideKey = `user_mood_override:${userId}`;
    try {
      await this.redisClient.set(moodOverrideKey, mood, 3600); // 1 hour expiry
    } catch (error) {
      console.warn(`Failed to override mood for user ${userId}:`, error);
    }
  }

  /**
   * Check if user has mood override
   */
  async hasMoodOverride(userId: string): Promise<boolean> {
    const moodOverrideKey = `user_mood_override:${userId}`;
    try {
      const override = await this.redisClient.get(moodOverrideKey);
      return override !== null;
    } catch (error) {
      console.warn(`Failed to check mood override for user ${userId}:`, error);
      return false;
    }
  }

  /**
   * Get overridden mood
   */
  async getOverriddenMood(userId: string): Promise<MoodType | null> {
    const moodOverrideKey = `user_mood_override:${userId}`;
    try {
      const override = await this.redisClient.get(moodOverrideKey);
      return override as MoodType | null;
    } catch (error) {
      console.warn(`Failed to get overridden mood for user ${userId}:`, error);
      return null;
    }
  }

  /**
   * Reset mood override
   */
  async resetMoodOverride(userId: string): Promise<void> {
    const moodOverrideKey = `user_mood_override:${userId}`;
    try {
      await this.redisClient.del(moodOverrideKey);
    } catch (error) {
      console.warn(`Failed to reset mood override for user ${userId}:`, error);
    }
  }
}
