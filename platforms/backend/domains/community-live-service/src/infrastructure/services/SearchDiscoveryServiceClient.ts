import axios from "axios";
import { EnvConfig } from "../../config/env-schema";
import { logger } from "../../utils/logger";

export interface CommunitySummary {
  id: string;
  name: string;
  description?: string;
  distanceMeters?: number;
  tags?: string[];
}

export class SearchDiscoveryServiceClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(config: EnvConfig) {
    this.baseUrl = config.NEXLIOX_SEARCH_DISCOVERY_SERVICE_URL;
    this.apiKey = config.NEXLIOX_SEARCH_DISCOVERY_SERVICE_API_KEY;
  }

  async searchCommunitiesNearby(
    lat: number,
    lon: number,
    radiusMeters: number,
    limit = 50,
  ): Promise<CommunitySummary[]> {
    try {
      const res = await axios.post<CommunitySummary[]>(
        `${this.baseUrl}/search/communities/nearby`,
        { lat, lon, radiusMeters, limit },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 4000,
        },
      );

      return res.data ?? [];
    } catch (error) {
      logger.error("SearchDiscoveryServiceClient.searchCommunitiesNearby failed", {
        error,
        lat,
        lon,
        radiusMeters,
      });
      return [];
    }
  }
}
