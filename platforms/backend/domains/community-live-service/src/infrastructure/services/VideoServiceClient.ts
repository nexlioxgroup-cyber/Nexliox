import axios from "axios";
import { EnvConfig } from "../../config/env-schema";
import { logger } from "../../utils/logger";

export interface StreamSession {
  id: string;
  sessionId: string;
  communityId: string;
  streamKey: string;
  playbackUrl: string;
  rtmpUrl: string;
  status: "pending" | "active" | "ended" | "failed";
  createdAt: Date;
  endedAt?: Date;
}

export interface Recording {
  id: string;
  sessionId: string;
  url: string;
  duration: number; // in seconds
  size: number; // in bytes
  status: "processing" | "available" | "failed";
  createdAt: Date;
}

export class VideoServiceClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(config: EnvConfig) {
    this.baseUrl = config.NEXLIOX_VIDEO_SERVICE_URL;
    // Remove the fallback to placeholder value
    this.apiKey = config.NEXLIOX_VIDEO_SERVICE_API_KEY;
  }

  /**
   * Create a new streaming session for a community
   * @param communityId The ID of the community
   * @param userId The ID of the user starting the stream
   * @returns Stream session details
   */
  async createStreamSession(
    communityId: string,
    userId: string,
  ): Promise<StreamSession> {
    try {
      const response = await axios.post<StreamSession>(
        `${this.baseUrl}/streams`,
        {
          communityId,
          userId,
          service: "community-live",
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
      logger.error(
        `Error creating stream session for communityId: ${communityId}`,
        { error },
      );
      throw error;
    }
  }

  /**
   * End a streaming session
   * @param sessionId The ID of the stream session
   * @returns Updated stream session details
   */
  async endStreamSession(sessionId: string): Promise<StreamSession> {
    try {
      const response = await axios.post<StreamSession>(
        `${this.baseUrl}/streams/${sessionId}/end`,
        {},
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
      logger.error(`Error ending stream session: ${sessionId}`, { error });
      throw error;
    }
  }

  /**
   * Get recording information for a stream session
   * @param sessionId The ID of the stream session
   * @returns Recording details or null if not available
   */
  async getRecording(sessionId: string): Promise<Recording | null> {
    try {
      const response = await axios.get<Recording>(
        `${this.baseUrl}/recordings/${sessionId}`,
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
      // If recording not found, return null
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        logger.warn(`Recording not found for sessionId: ${sessionId}`);
        return null;
      }

      logger.error(`Error fetching recording for sessionId: ${sessionId}`, {
        error,
      });
      throw error;
    }
  }

  /**
   * Delete a recording
   * @param recordingId The ID of the recording to delete
   * @returns True if successful
   */
  async deleteRecording(recordingId: string): Promise<boolean> {
    try {
      await axios.delete(`${this.baseUrl}/recordings/${recordingId}`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 5000, // 5 second timeout
      });

      return true;
    } catch (error) {
      logger.error(`Error deleting recording: ${recordingId}`, { error });
      return false;
    }
  }
}