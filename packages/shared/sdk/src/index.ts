import logger from '@nexliox/logger';
import { User, AuthToken, ApiResponse } from '@nexliox/types';
import fetch, { RequestInit as NodeFetchRequestInit, Response as NodeFetchResponse } from 'node-fetch';

export class NexlioxSDK {
  private baseUrl: string;
  private apiKey: string;
  private authToken: string | null = null;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  // Authentication methods
  async login(email: string, password: string): Promise<ApiResponse<AuthToken>> {
    try {
      const response = await this.makeRequest('/auth/login', 'POST', { email, password });
      const data = await response.json() as ApiResponse<AuthToken>;
      
      if (data.success) {
        this.authToken = data.data?.accessToken || null;
      }
      
      return data;
    } catch (error) {
      logger.error('Login failed', { error });
      return {
        success: false,
        error: {
          code: 'LOGIN_FAILED',
          message: 'Failed to login'
        }
      };
    }
  }

  async logout(): Promise<ApiResponse<null>> {
    try {
      const response = await this.makeRequest('/auth/logout', 'POST');
      const data = await response.json() as ApiResponse<null>;
      
      if (data.success) {
        this.authToken = null;
      }
      
      return data;
    } catch (error) {
      logger.error('Logout failed', { error });
      return {
        success: false,
        error: {
          code: 'LOGOUT_FAILED',
          message: 'Failed to logout'
        }
      };
    }
  }

  // User methods
  async getCurrentUser(): Promise<ApiResponse<User>> {
    try {
      const response = await this.makeRequest('/users/me', 'GET');
      const data = await response.json() as ApiResponse<User>;
      return data;
    } catch (error) {
      logger.error('Failed to get current user', { error });
      return {
        success: false,
        error: {
          code: 'USER_FETCH_FAILED',
          message: 'Failed to fetch user data'
        }
      };
    }
  }

  async updateUser(userData: Partial<User>): Promise<ApiResponse<User>> {
    try {
      const response = await this.makeRequest('/users/me', 'PUT', userData);
      const data = await response.json() as ApiResponse<User>;
      return data;
    } catch (error) {
      logger.error('Failed to update user', { error });
      return {
        success: false,
        error: {
          code: 'USER_UPDATE_FAILED',
          message: 'Failed to update user data'
        }
      };
    }
  }

  // Generic request method
  private async makeRequest(
    endpoint: string,
    method: string,
    body?: any
  ): Promise<NodeFetchResponse> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-API-Key': this.apiKey
    };

    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    const options: NodeFetchRequestInit = {
      method,
      headers
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    logger.info('Making API request', { url, method });
    return fetch(url, options);
  }

  // Set auth token manually
  setAuthToken(token: string): void {
    this.authToken = token;
  }

  // Get current auth token
  getAuthToken(): string | null {
    return this.authToken;
  }
}

// Export types and interfaces
export * from '@nexliox/types';

// Default export
export default NexlioxSDK;