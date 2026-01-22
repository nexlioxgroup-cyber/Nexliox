import axios from "axios";
import { EnvConfig } from "../../config/env-schema";
import { logger } from "../../utils/logger";

export interface UserProfile {
  id: string;
  kycLevel: number; // 0 = no KYC, 1 = basic, 2 = full KYC
  payoutInfoRef?: string;
  email: string;
  displayName: string;
  // other fields...
}

export class UserProfileServiceClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(config: EnvConfig) {
    this.baseUrl = config.NEXLIOX_USER_PROFILE_SERVICE_URL;
    // Remove the fallback to placeholder value
    this.apiKey = config.NEXLIOX_USER_PROFILE_SERVICE_API_KEY;
  }

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const response = await axios.get<UserProfile>(
        `${this.baseUrl}/profiles/${userId}`,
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
      // If user not found, return null
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        logger.warn(`User profile not found for userId: ${userId}`);
        return null;
      }

      // Log other errors
      logger.error(`Error fetching user profile for userId: ${userId}`, {
        error,
      });
      // Re-throw other errors
      throw error;
    }
  }

  async isUserKYC2Verified(userId: string): Promise<boolean> {
    try {
      const profile = await this.getUserProfile(userId);
      return profile !== null && profile.kycLevel >= 2;
    } catch (error) {
      logger.error(`Error checking KYC2 verification for userId: ${userId}`, {
        error,
      });
      // If we can't verify, default to false for security
      return false;
    }
  }

  async getUserEmail(userId: string): Promise<string | null> {
    try {
      const profile = await this.getUserProfile(userId);
      return profile ? profile.email : null;
    } catch (error) {
      logger.error(`Error fetching user email for userId: ${userId}`, {
        error,
      });
      return null;
    }
  }

  async getUserDisplayName(userId: string): Promise<string | null> {
    try {
      const profile = await this.getUserProfile(userId);
      return profile ? profile.displayName : null;
    } catch (error) {
      logger.error(`Error fetching user display name for userId: ${userId}`, {
        error,
      });
      return null;
    }
  }
}