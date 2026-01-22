import axios from "axios";

export interface ModerationResult {
  isFlagged: boolean;
  categories: string[];
  confidence: number;
  suggestedAction: "allow" | "review" | "block";
}

export interface FraudRiskResult {
  riskScore: number;
  riskFactors: string[];
  confidence: number;
  suggestedAction: "allow" | "review" | "block";
}

export interface AccountMergeRiskResult {
  riskScore: number;
  riskFactors: string[];
  confidence: number;
  requiresManualReview: boolean;
}

export class AIGatewayClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  /**
   * Moderate content using the AI Gateway
   * @param content The content to moderate
   * @param userId The ID of the user who created the content
   * @returns Moderation result with flagging decision and categories
   */
  async moderateContent(
    content: string,
    userId: string,
  ): Promise<ModerationResult> {
    try {
      const response = await axios.post<ModerationResult>(
        `${this.baseUrl}/moderate/content`,
        {
          content,
          userId,
          context: "auth_service",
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
    } catch (error: any) {
      console.error("Error moderating content", error);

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
   * Score user behavior for fraud detection using the AI Gateway
   * @param userData User behavior data to score
   * @param userId The ID of the user
   * @returns Fraud risk result
   */
  async scoreFraudRisk(
    userData: any,
    userId: string,
  ): Promise<FraudRiskResult> {
    try {
      const response = await axios.post<FraudRiskResult>(
        `${this.baseUrl}/score/fraud`,
        {
          userData,
          userId,
          context: "auth_service",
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
    } catch (error: any) {
      console.error("Error scoring fraud risk", error);

      // Return a safe default result in case of error
      return {
        riskScore: 0.1,
        riskFactors: [],
        confidence: 0,
        suggestedAction: "allow",
      };
    }
  }

  /**
   * Score account merge risk using the AI Gateway
   * @param sourceUserId The ID of the source user
   * @param targetUserId The ID of the target user
   * @param mergeData Additional data about the merge
   * @returns Account merge risk result
   */
  async scoreAccountMergeRisk(
    sourceUserId: string,
    targetUserId: string,
    mergeData: any,
  ): Promise<AccountMergeRiskResult> {
    try {
      const response = await axios.post<AccountMergeRiskResult>(
        `${this.baseUrl}/score/account-merge`,
        {
          sourceUserId,
          targetUserId,
          mergeData,
          context: "auth_service",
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
    } catch (error: any) {
      console.error("Error scoring account merge risk", error);

      // Return a safe default result in case of error
      return {
        riskScore: 0.1,
        riskFactors: [],
        confidence: 0,
        requiresManualReview: false,
      };
    }
  }
}
