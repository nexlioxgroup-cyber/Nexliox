import axios from "axios";
import { EnvConfig } from "../../config/env-schema";
import { logger } from "../../utils/logger";

export class UserSettingsServiceClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(config: EnvConfig) {
    this.baseUrl = config.NEXLIOX_USER_SETTINGS_SERVICE_URL;
    this.apiKey = config.NEXLIOX_USER_SETTINGS_SERVICE_API_KEY;
  }

  async getDiscoveryRadius(userId: string): Promise<number | null> {
    try {
      const res = await axios.get<{ radiusMeters: number }>(
        `${this.baseUrl}/users/${userId}/discovery-radius`,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
          timeout: 3000,
        },
      );

      return res.data?.radiusMeters ?? null;
    } catch (error) {
      logger.error(`Failed to fetch discovery radius for user ${userId}`, {
        error,
      });
      return null;
    }
  }

  async isInvisible(userId: string): Promise<boolean> {
    try {
      const res = await axios.get<{ invisible: boolean }>(
        `${this.baseUrl}/users/${userId}/privacy/invisible`,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
          timeout: 2500,
        },
      );

      return !!res.data?.invisible;
    } catch (error) {
      logger.error(`Failed to fetch invisible flag for user ${userId}`, {
        error,
      });
      return false;
    }
  }
}
