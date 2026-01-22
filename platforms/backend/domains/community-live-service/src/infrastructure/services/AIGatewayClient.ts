import axios from "axios";
import { EnvConfig } from "../../config/env-schema";
import { logger } from "../../utils/logger";

export interface ModerationResult {
  isFlagged: boolean;
  categories: string[];
  confidence: number;
  suggestedAction: "allow" | "review" | "block";
}

export class AIGatewayClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(config: EnvConfig) {
    this.baseUrl = config.NEXLIOX_AI_GATEWAY_URL;
    this.apiKey = config.NEXLIOX_AI_GATEWAY_API_KEY;
  }

  /**
   * Moderate chat content using the AI Gateway
   * @param content The text content to moderate
   * @param userId The ID of the user who created the content
   * @returns Moderation result with flagging decision and categories
   */
  async moderateChatContent(
    content: string,
    userId: string,
  ): Promise<ModerationResult> {
    try {
      const response = await axios.post<ModerationResult>(
        `${this.baseUrl}/moderate/chat`,
        {
          content,
          userId,
          context: "community_live_chat",
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 5000, // 5 second timeout
        },
      );

      return response.data;
    } catch (error) {
      logger.error(`Error moderating chat content for userId: ${userId}`, {
        error,
      });

      // Return a safe default result in case of error
      return {
        isFlagged: false,
        categories: [],
        confidence: 0,
        suggestedAction: "allow",
      };
    }
  }

  /**
   * Report moderation feedback to improve the AI model
   * @param contentId The ID of the content that was moderated
   * @param actualDecision The actual moderation decision made by a human
   */
  async reportModerationFeedback(
    contentId: string,
    actualDecision: "allow" | "block",
  ): Promise<void> {
    try {
      await axios.post(
        `${this.baseUrl}/feedback`,
        {
          contentId,
          actualDecision,
          service: "community-live-service",
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 3000, // 3 second timeout
        },
      );

      logger.info(
        `Successfully reported moderation feedback for contentId: ${contentId}`,
      );
    } catch (error) {
      logger.error(
        `Error reporting moderation feedback for contentId: ${contentId}`,
        { error },
      );
      // Don't throw error as this is just feedback reporting
    }
  }
}
