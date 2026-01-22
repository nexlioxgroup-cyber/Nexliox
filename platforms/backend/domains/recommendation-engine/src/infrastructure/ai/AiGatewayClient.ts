import axios, { AxiosInstance } from 'axios';

export class AiGatewayClient {
  private client: AxiosInstance;
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.AI_GATEWAY_URL || 'http://localhost:3000';
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async rankCandidates(candidates: any[], context: any): Promise<RankResponse> {
    try {
      const response = await this.client.post<RankResponse>('/ai/rank', {
        candidates,
        context,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to rank candidates:', error);
      throw error;
    }
  }

  async moderateContent(content: string): Promise<ModerateResponse> {
    try {
      const response = await this.client.post<ModerateResponse>('/ai/moderate', {
        content,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to moderate content:', error);
      throw error;
    }
  }

  async generateEmbedding(text: string): Promise<EmbeddingResponse> {
    try {
      const response = await this.client.post<EmbeddingResponse>('/ai/embeddings', {
        text,
      });
      return response.data;
    } catch (error) {
      console.error('Failed to generate embedding:', error);
      throw error;
    }
  }

  async getModels(): Promise<ModelInfo[]> {
    try {
      const response = await this.client.get<ModelInfo[]>('/ai/models');
      return response.data;
    } catch (error) {
      console.error('Failed to get models:', error);
      throw error;
    }
  }

  async sendFeedback(feedback: any): Promise<void> {
    try {
      await this.client.post('/ai/feedback', feedback);
    } catch (error) {
      console.error('Failed to send feedback to AI Gateway:', error);
      throw error;
    }
  }

  async enrichFeatures(contentItems: any[]): Promise<any[]> {
    try {
      const response = await this.client.post<any[]>('/ai/enrich-features', {
        contentItems
      });
      return response.data;
    } catch (error) {
      console.error('Failed to enrich features:', error);
      throw error;
    }
  }
}

export interface RankRequest {
  candidates: any[];
  context: any;
}

export interface RankResponse {
  rankedList: any[];
}

export interface ModerateRequest {
  content: string;
}

export interface ModerateResponse {
  score: number;
  labels: string[];
  confidence: number;
}

export interface EmbeddingRequest {
  text: string;
}

export interface EmbeddingResponse {
  vectorRef: string;
  vectorMeta: any;
}

export interface ModelInfo {
  id: string;
  name: string;
  version: string;
  latencyClass: 'real-time' | 'offline';
}