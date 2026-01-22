import { AIGatewayClient } from '../../infrastructure/services/AIGatewayClient';

export interface ModerationResult {
  score: number;
  labels: string[];
  confidence: number;
  isApproved: boolean;
  moderationAction?: 'approve' | 'flag' | 'reject' | 'quarantine';
  reason?: string;
}

export class ContentModerationService {
  private aiGatewayClient: AIGatewayClient;
  private readonly MODERATION_THRESHOLD = 0.8; // Threshold for content rejection

  constructor(aiGatewayClient: AIGatewayClient) {
    this.aiGatewayClient = aiGatewayClient;
  }

  /**
   * Moderate post content
   * @param content The post content to moderate
   * @param userId The user ID who created the post
   * @returns Moderation result with approval status and action
   */
  async moderatePostContent(content: string, userId: string): Promise<ModerationResult> {
    try {
      // Moderate the content using AI Gateway
      const moderationResult = await this.aiGatewayClient.moderateContent(content);
      
      // Determine moderation action based on score and labels
      const isApproved = moderationResult.score < this.MODERATION_THRESHOLD;
      let moderationAction: 'approve' | 'flag' | 'reject' | 'quarantine' = 'approve';
      let reason = 'Content approved by moderation system';
      
      if (!isApproved) {
        // Check for severe violations
        if (moderationResult.labels.includes('violence') || moderationResult.labels.includes('harassment')) {
          moderationAction = 'reject';
          reason = 'Content contains severe violations';
        } else if (moderationResult.labels.includes('spam')) {
          moderationAction = 'quarantine';
          reason = 'Content flagged as potential spam';
        } else {
          moderationAction = 'flag';
          reason = 'Content flagged for review';
        }
      }
      
      return {
        ...moderationResult,
        isApproved,
        moderationAction,
        reason
      };
    } catch (error) {
      console.error('Error moderating post content', error);
      // In case of moderation service failure, default to flagging for manual review
      return {
        score: 0.5,
        labels: ['moderation_error'],
        confidence: 0.0,
        isApproved: false,
        moderationAction: 'flag',
        reason: 'Content flagged due to moderation service error'
      };
    }
  }

  /**
   * Moderate comment content
   * @param content The comment content to moderate
   * @param userId The user ID who created the comment
   * @returns Moderation result with approval status and action
   */
  async moderateCommentContent(content: string, userId: string): Promise<ModerationResult> {
    try {
      // Moderate the content using AI Gateway
      const moderationResult = await this.aiGatewayClient.moderateContent(content);
      
      // Determine moderation action based on score and labels
      const isApproved = moderationResult.score < this.MODERATION_THRESHOLD;
      let moderationAction: 'approve' | 'flag' | 'reject' | 'quarantine' = 'approve';
      let reason = 'Content approved by moderation system';
      
      if (!isApproved) {
        // Check for severe violations
        if (moderationResult.labels.includes('violence') || moderationResult.labels.includes('harassment')) {
          moderationAction = 'reject';
          reason = 'Content contains severe violations';
        } else if (moderationResult.labels.includes('spam')) {
          moderationAction = 'quarantine';
          reason = 'Content flagged as potential spam';
        } else {
          moderationAction = 'flag';
          reason = 'Content flagged for review';
        }
      }
      
      return {
        ...moderationResult,
        isApproved,
        moderationAction,
        reason
      };
    } catch (error) {
      console.error('Error moderating comment content', error);
      // In case of moderation service failure, default to flagging for manual review
      return {
        score: 0.5,
        labels: ['moderation_error'],
        confidence: 0.0,
        isApproved: false,
        moderationAction: 'flag',
        reason: 'Content flagged due to moderation service error'
      };
    }
  }

  /**
   * Moderate media content
   * @param mediaUrls Array of media URLs to moderate
   * @param userId The user ID who uploaded the media
   * @returns Array of moderation results for each media item
   */
  async moderateMediaContent(mediaUrls: string[], userId: string): Promise<ModerationResult[]> {
    const results: ModerationResult[] = [];
    
    try {
      // For each media URL, generate captions and moderate the captions
      for (const mediaUrl of mediaUrls) {
        try {
          // Generate captions for the media
          const captionsResult = await this.aiGatewayClient.generateCaptions(mediaUrl);
          
          // Moderate the captions content
          const moderationResult = await this.moderatePostContent(
            `${captionsResult.captions} ${captionsResult.transcripts}`,
            userId
          );
          
          results.push(moderationResult);
        } catch (error) {
          console.error(`Error moderating media ${mediaUrl}`, error);
          // In case of error, flag the media for review
          results.push({
            score: 0.5,
            labels: ['media_moderation_error'],
            confidence: 0.0,
            isApproved: false,
            moderationAction: 'flag',
            reason: 'Media flagged due to moderation error'
          });
        }
      }
      
      return results;
    } catch (error) {
      console.error('Error moderating media content', error);
      throw error;
    }
  }

  /**
   * Check if content requires manual review
   * @param moderationResult The moderation result to check
   * @returns True if content requires manual review
   */
  requiresManualReview(moderationResult: ModerationResult): boolean {
    return moderationResult.moderationAction === 'flag' || 
           moderationResult.moderationAction === 'quarantine';
  }

  /**
   * Check if content should be automatically rejected
   * @param moderationResult The moderation result to check
   * @returns True if content should be automatically rejected
   */
  shouldAutoReject(moderationResult: ModerationResult): boolean {
    return moderationResult.moderationAction === 'reject';
  }
}