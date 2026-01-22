import axios from 'axios';
import { getConfig } from '@bootstrap/config';

export interface EmbeddingRequest {
  text: string;
}

export interface EmbeddingResponse {
  vectorRef: string;
  vectorMeta: any;
}

export interface ModerationRequest {
  content: string;
}

export interface ModerationResponse {
  score: number;
  labels: string[];
  confidence: number;
}

export interface RankRequest {
  candidates: any[];
  context: any;
}

export interface RankResponse {
  rankedList: any[];
}

export class AiGatewayClient {
  private baseUrl: string;
  private axiosInstance: any;

  constructor() {
    const config = getConfig();
    this.baseUrl = `http://${config.aiGatewayHost || 'localhost'}:${config.aiGatewayPort || 3000}`;
    this.axiosInstance = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
    });
  }

  async generateEmbeddings(request: EmbeddingRequest): Promise<EmbeddingResponse> {
    try {
      const response = await this.axiosInstance.post('/ai/embeddings', request);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to generate embeddings: ${error}`);
    }
  }

  async moderateContent(request: ModerationRequest): Promise<ModerationResponse> {
    try {
      const response = await this.axiosInstance.post('/ai/moderate', request);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to moderate content: ${error}`);
    }
  }

  async rankCandidates(request: RankRequest): Promise<RankResponse> {
    try {
      const response = await this.axiosInstance.post('/ai/rank', request);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to rank candidates: ${error}`);
    }
  }
}