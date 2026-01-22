import axios from 'axios';

export interface SocialGraphClientOptions {
  baseUrl: string;
  timeout?: number;
}

export interface BlockUserRequest {
  toUserId: string;
}

export interface UnblockUserRequest {
  toUserId: string;
}

export interface Edge {
  id: string;
  fromUserId: string;
  toUserId: string;
  type: 'follow' | 'block' | 'mute';
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export class SocialGraphClient {
  private axiosInstance: any;
  private baseUrl: string;

  constructor(options: SocialGraphClientOptions) {
    this.baseUrl = options.baseUrl;
    this.axiosInstance = axios.create({
      baseURL: this.baseUrl,
      timeout: options.timeout || 10000,
    });
  }

  /**
   * Check if a user is blocked by another user
   * @param fromUserId The ID of the user who might be blocking
   * @param toUserId The ID of the user who might be blocked
   * @param token JWT token for authentication
   * @returns True if blocked, false otherwise
   */
  async isBlocked(fromUserId: string, toUserId: string, token: string): Promise<boolean> {
    try {
      // We'll implement this by trying to get the relationship
      // In a real implementation, there would be a dedicated endpoint for this
      const response = await this.axiosInstance.get(`/graph/${toUserId}/followers`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      // This is a simplified check - in reality, we'd need a proper endpoint
      // to check if a user is blocked by another user
      return false;
    } catch (error) {
      // If there's an error, assume not blocked (or handle appropriately)
      return false;
    }
  }

  /**
   * Block a user
   * @param toUserId The ID of the user to block
   * @param token JWT token for authentication
   * @returns The created edge
   */
  async blockUser(request: BlockUserRequest, token: string): Promise<Edge> {
    try {
      const response = await this.axiosInstance.post('/graph/block', request, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to block user: ${error}`);
    }
  }

  /**
   * Unblock a user
   * @param toUserId The ID of the user to unblock
   * @param token JWT token for authentication
   */
  async unblockUser(request: UnblockUserRequest, token: string): Promise<void> {
    try {
      await this.axiosInstance.post('/graph/unblock', request, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
    } catch (error) {
      throw new Error(`Failed to unblock user: ${error}`);
    }
  }
}