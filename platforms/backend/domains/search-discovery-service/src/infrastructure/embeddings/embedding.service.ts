import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

export interface EmbeddingRequest {
  input: string | string[];
  model: string;
}

export interface EmbeddingResponse {
  object: string;
  data: Array<{
    object: string;
    index: number;
    embedding: number[];
  }>;
  model: string;
  usage: {
    prompt_tokens: number;
    total_tokens: number;
  };
}

@Injectable()
export class EmbeddingService {
  private readonly logger = new Logger(EmbeddingService.name);
  private readonly apiUrl: string;
  private readonly apiKey: string;
  private readonly model = 'text-embedding-3-large';
  private readonly dimensions = 1536;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.apiUrl = this.configService.get('EMBEDDING_API_URL') || 'https://api.openai.com/v1';
    this.apiKey = this.configService.get('EMBEDDING_API_KEY');

    if (!this.apiKey) {
      this.logger.warn('EMBEDDING_API_KEY not configured. Semantic search will use mock embeddings.');
    }
  }

  /**
   * Generate embedding for a single text
   */
  async generateEmbedding(text: string): Promise<number[]> {
    if (!text || text.trim().length === 0) {
      throw new Error('Text input cannot be empty');
    }

    try {
      const response = await this.generateEmbeddings([text]);
      return response[0];
    } catch (error) {
      this.logger.error(`Failed to generate embedding: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate embeddings for multiple texts in batch
   */
  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    if (!texts || texts.length === 0) {
      throw new Error('Texts array cannot be empty');
    }

    // Validate inputs
    const validTexts = texts.filter(t => t && t.trim().length > 0);
    if (validTexts.length === 0) {
      throw new Error('No valid texts provided for embedding');
    }

    // If API key not configured, use mock embeddings
    if (!this.apiKey) {
      this.logger.warn('Using mock embeddings. Configure EMBEDDING_API_KEY for production.');
      return this.generateMockEmbeddings(validTexts);
    }

    try {
      const payload: EmbeddingRequest = {
        input: validTexts,
        model: this.model,
      };

      const response = await firstValueFrom(
        this.httpService.post<EmbeddingResponse>(`${this.apiUrl}/embeddings`, payload, {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }),
      );

      // Sort by index to maintain order
      const embeddings = response.data.data
        .sort((a, b) => a.index - b.index)
        .map(item => item.embedding);

      this.logger.debug(
        `Generated ${embeddings.length} embeddings (${response.data.usage.prompt_tokens} tokens)`,
      );

      return embeddings;
    } catch (error) {
      this.logger.error(`Embedding API error: ${error.message}`);
      throw new Error(`Failed to generate embeddings: ${error.message}`);
    }
  }

  /**
   * Calculate cosine similarity between two embeddings
   */
  calculateSimilarity(embedding1: number[], embedding2: number[]): number {
    if (embedding1.length !== embedding2.length) {
      throw new Error('Embeddings must have the same dimension');
    }

    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;

    for (let i = 0; i < embedding1.length; i++) {
      dotProduct += embedding1[i] * embedding2[i];
      norm1 += embedding1[i] * embedding1[i];
      norm2 += embedding2[i] * embedding2[i];
    }

    const magnitude = Math.sqrt(norm1) * Math.sqrt(norm2);
    if (magnitude === 0) return 0;

    return dotProduct / magnitude;
  }

  /**
   * Find most similar embeddings using cosine similarity
   */
  findSimilar(queryEmbedding: number[], embeddings: number[][], topK: number = 10): Array<{
    index: number;
    similarity: number;
  }> {
    const similarities = embeddings.map((embedding, index) => ({
      index,
      similarity: this.calculateSimilarity(queryEmbedding, embedding),
    }));

    return similarities
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, topK);
  }

  /**
   * Batch process texts for embedding with rate limiting
   */
  async batchGenerateEmbeddings(
    texts: string[],
    batchSize: number = 25,
    delayMs: number = 100,
  ): Promise<number[][]> {
    const results: number[][] = [];

    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);

      try {
        const batchEmbeddings = await this.generateEmbeddings(batch);
        results.push(...batchEmbeddings);

        // Rate limiting delay
        if (i + batchSize < texts.length) {
          await new Promise(resolve => setTimeout(resolve, delayMs));
        }
      } catch (error) {
        this.logger.error(`Failed to process batch ${Math.floor(i / batchSize)}: ${error.message}`);
        throw error;
      }
    }

    return results;
  }

  /**
   * Generate mock embeddings for testing/development
   * Uses deterministic hashing to ensure consistent results
   */
  private generateMockEmbeddings(texts: string[]): number[][] {
    return texts.map(text => {
      // Create deterministic embedding based on text hash
      const seed = this.hashString(text);
      const embedding: number[] = [];

      for (let i = 0; i < this.dimensions; i++) {
        const x = Math.sin(seed + i) * 10000;
        embedding.push(x - Math.floor(x));
      }

      // Normalize to unit vector
      const norm = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
      return embedding.map(val => val / norm);
    });
  }

  /**
   * Simple string hash for mock embeddings
   */
  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Get embedding model info
   */
  getModelInfo() {
    return {
      model: this.model,
      dimensions: this.dimensions,
      maxTokens: 8191,
      costPerMillion: 0.02, // USD for input tokens
    };
  }
}
