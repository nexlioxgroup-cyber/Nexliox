import { Logger } from '@nexliox/logger';
import axios from 'axios';

export interface SemanticEmbedding {
  vector: number[];
  model: string;
  dimensions: number;
  metadata?: Record<string, any>;
}

export interface SemanticSearchQuery {
  text: string;
  context?: string;
  filters?: Record<string, any>;
  topK?: number;
  threshold?: number;
  hybrid?: boolean;
}

export interface SemanticSearchResult {
  id: string;
  score: number;
  content: string;
  metadata: Record<string, any>;
  embedding?: number[];
  highlights?: string[];
}

export interface EmbeddingModel {
  name: string;
  dimensions: number;
  maxTokens: number;
  endpoint: string;
}

export class SemanticSearchService {
  private readonly logger: Logger;
  private readonly models: Map<string, EmbeddingModel>;
  private readonly defaultModel: string;
  private readonly apiKey: string;

  constructor(config: { apiKey: string; defaultModel?: string }) {
    this.logger = new Logger('SemanticSearchService');
    this.apiKey = config.apiKey;
    this.defaultModel = config.defaultModel || 'text-embedding-ada-002';

    // Initialize available embedding models
    this.models = new Map([
      [
        'text-embedding-ada-002',
        {
          name: 'text-embedding-ada-002',
          dimensions: 1536,
          maxTokens: 8191,
          endpoint: 'https://api.openai.com/v1/embeddings',
        },
      ],
      [
        'text-embedding-3-small',
        {
          name: 'text-embedding-3-small',
          dimensions: 1536,
          maxTokens: 8191,
          endpoint: 'https://api.openai.com/v1/embeddings',
        },
      ],
      [
        'text-embedding-3-large',
        {
          name: 'text-embedding-3-large',
          dimensions: 3072,
          maxTokens: 8191,
          endpoint: 'https://api.openai.com/v1/embeddings',
        },
      ],
      [
        'sentence-transformers/all-mpnet-base-v2',
        {
          name: 'sentence-transformers/all-mpnet-base-v2',
          dimensions: 768,
          maxTokens: 512,
          endpoint: 'http://localhost:8000/embed', // Local model server
        },
      ],
      [
        'cohere-embed-multilingual-v3',
        {
          name: 'embed-multilingual-v3.0',
          dimensions: 1024,
          maxTokens: 512,
          endpoint: 'https://api.cohere.ai/v1/embed',
        },
      ],
    ]);
  }

  /**
   * Generate semantic embedding for text
   */
  async generateEmbedding(
    text: string,
    modelName?: string
  ): Promise<SemanticEmbedding> {
    try {
      const model = this.models.get(modelName || this.defaultModel);
      if (!model) {
        throw new Error(`Model ${modelName} not found`);
      }

      // Truncate text if necessary
      const truncatedText = this.truncateText(text, model.maxTokens);

      let embedding: number[];

      if (model.endpoint.includes('openai.com')) {
        embedding = await this.generateOpenAIEmbedding(
          truncatedText,
          model.name
        );
      } else if (model.endpoint.includes('cohere.ai')) {
        embedding = await this.generateCohereEmbedding(
          truncatedText,
          model.name
        );
      } else {
        embedding = await this.generateLocalEmbedding(truncatedText, model);
      }

      this.logger.debug('Embedding generated', {
        textLength: text.length,
        dimensions: embedding.length,
        model: model.name,
      });

      return {
        vector: embedding,
        model: model.name,
        dimensions: embedding.length,
        metadata: {
          textLength: text.length,
          truncated: text.length !== truncatedText.length,
        },
      };
    } catch (error) {
      this.logger.error('Failed to generate embedding', { error, text });
      throw new Error('Embedding generation failed');
    }
  }

  /**
   * Perform semantic search with vector similarity
   */
  async semanticSearch(
    query: SemanticSearchQuery
  ): Promise<SemanticSearchResult[]> {
    try {
      // Generate query embedding
      const queryEmbedding = await this.generateEmbedding(query.text);

      // If hybrid search is enabled, combine semantic and keyword search
      if (query.hybrid) {
        return await this.hybridSearch(query, queryEmbedding);
      }

      // Perform pure semantic search using vector database
      const results = await this.vectorSearch(
        queryEmbedding.vector,
        query.topK || 10,
        query.filters
      );

      // Filter by threshold if specified
      const filteredResults = query.threshold
        ? results.filter((r) => r.score >= query.threshold!)
        : results;

      // Add highlights for semantic matches
      const highlightedResults = await this.addSemanticHighlights(
        filteredResults,
        query.text
      );

      this.logger.info('Semantic search completed', {
        query: query.text,
        resultsCount: highlightedResults.length,
      });

      return highlightedResults;
    } catch (error) {
      this.logger.error('Semantic search failed', { error, query });
      throw new Error('Semantic search failed');
    }
  }

  /**
   * Hybrid search combining semantic and keyword matching
   */
  async hybridSearch(
    query: SemanticSearchQuery,
    queryEmbedding: SemanticEmbedding
  ): Promise<SemanticSearchResult[]> {
    try {
      // Perform semantic search
      const semanticResults = await this.vectorSearch(
        queryEmbedding.vector,
        query.topK || 20,
        query.filters
      );

      // Perform keyword search
      const keywordResults = await this.keywordSearch(
        query.text,
        query.topK || 20,
        query.filters
      );

      // Merge and re-rank results using reciprocal rank fusion
      const mergedResults = this.reciprocalRankFusion(
        [semanticResults, keywordResults],
        query.topK || 10
      );

      this.logger.info('Hybrid search completed', {
        query: query.text,
        semanticCount: semanticResults.length,
        keywordCount: keywordResults.length,
        mergedCount: mergedResults.length,
      });

      return mergedResults;
    } catch (error) {
      this.logger.error('Hybrid search failed', { error });
      throw new Error('Hybrid search failed');
    }
  }

  /**
   * Semantic similarity between two texts
   */
  async calculateSimilarity(text1: string, text2: string): Promise<number> {
    try {
      const [embedding1, embedding2] = await Promise.all([
        this.generateEmbedding(text1),
        this.generateEmbedding(text2),
      ]);

      return this.cosineSimilarity(embedding1.vector, embedding2.vector);
    } catch (error) {
      this.logger.error('Failed to calculate similarity', { error });
      throw new Error('Similarity calculation failed');
    }
  }

  /**
   * Batch generate embeddings for multiple texts
   */
  async batchGenerateEmbeddings(
    texts: string[],
    modelName?: string
  ): Promise<SemanticEmbedding[]> {
    try {
      const batchSize = 100; // Process in batches to avoid rate limits
      const embeddings: SemanticEmbedding[] = [];

      for (let i = 0; i < texts.length; i += batchSize) {
        const batch = texts.slice(i, i + batchSize);
        const batchEmbeddings = await Promise.all(
          batch.map((text) => this.generateEmbedding(text, modelName))
        );
        embeddings.push(...batchEmbeddings);

        this.logger.debug('Batch embeddings generated', {
          processed: embeddings.length,
          total: texts.length,
        });
      }

      return embeddings;
    } catch (error) {
      this.logger.error('Batch embedding generation failed', { error });
      throw new Error('Batch embedding failed');
    }
  }

  /**
   * Semantic clustering of texts
   */
  async clusterTexts(
    texts: string[],
    numClusters: number
  ): Promise<Map<number, string[]>> {
    try {
      // Generate embeddings for all texts
      const embeddings = await this.batchGenerateEmbeddings(texts);

      // Perform k-means clustering
      const clusters = this.kMeansClustering(
        embeddings.map((e) => e.vector),
        numClusters
      );

      // Group texts by cluster
      const clusterMap = new Map<number, string[]>();
      clusters.forEach((cluster, index) => {
        if (!clusterMap.has(cluster)) {
          clusterMap.set(cluster, []);
        }
        clusterMap.get(cluster)!.push(texts[index]);
      });

      this.logger.info('Text clustering completed', {
        textsCount: texts.length,
        clustersCount: numClusters,
      });

      return clusterMap;
    } catch (error) {
      this.logger.error('Text clustering failed', { error });
      throw new Error('Clustering failed');
    }
  }

  // Private helper methods

  private async generateOpenAIEmbedding(
    text: string,
    model: string
  ): Promise<number[]> {
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/embeddings',
        {
          input: text,
          model,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.apiKey}`,
          },
        }
      );

      return response.data.data[0].embedding;
    } catch (error) {
      this.logger.error('OpenAI embedding failed', { error });
      throw error;
    }
  }

  private async generateCohereEmbedding(
    text: string,
    model: string
  ): Promise<number[]> {
    try {
      const response = await axios.post(
        'https://api.cohere.ai/v1/embed',
        {
          texts: [text],
          model,
          input_type: 'search_document',
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.apiKey}`,
          },
        }
      );

      return response.data.embeddings[0];
    } catch (error) {
      this.logger.error('Cohere embedding failed', { error });
      throw error;
    }
  }

  private async generateLocalEmbedding(
    text: string,
    model: EmbeddingModel
  ): Promise<number[]> {
    try {
      const response = await axios.post(model.endpoint, {
        text,
        model: model.name,
      });

      return response.data.embedding;
    } catch (error) {
      this.logger.error('Local embedding failed', { error });
      throw error;
    }
  }

  private truncateText(text: string, maxTokens: number): string {
    // Simple truncation based on character count
    // In production, use proper tokenizer
    const avgCharsPerToken = 4;
    const maxChars = maxTokens * avgCharsPerToken;

    if (text.length <= maxChars) {
      return text;
    }

    return text.substring(0, maxChars);
  }

  private async vectorSearch(
    queryVector: number[],
    topK: number,
    filters?: Record<string, any>
  ): Promise<SemanticSearchResult[]> {
    // In production, query vector database (Pinecone, Weaviate, Qdrant, etc.)
    // This is a placeholder
    return [];
  }

  private async keywordSearch(
    query: string,
    topK: number,
    filters?: Record<string, any>
  ): Promise<SemanticSearchResult[]> {
    // In production, query Elasticsearch or similar
    // This is a placeholder
    return [];
  }

  private reciprocalRankFusion(
    resultLists: SemanticSearchResult[][],
    topK: number,
    k: number = 60
  ): SemanticSearchResult[] {
    const scoreMap = new Map<string, { score: number; result: SemanticSearchResult }>();

    resultLists.forEach((results) => {
      results.forEach((result, index) => {
        const rrfScore = 1 / (k + index + 1);
        const existing = scoreMap.get(result.id);

        if (existing) {
          existing.score += rrfScore;
        } else {
          scoreMap.set(result.id, { score: rrfScore, result });
        }
      });
    });

    return Array.from(scoreMap.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map(({ score, result }) => ({ ...result, score }));
  }

  private cosineSimilarity(vec1: number[], vec2: number[]): number {
    let dotProduct = 0;
    let mag1 = 0;
    let mag2 = 0;

    for (let i = 0; i < vec1.length; i++) {
      dotProduct += vec1[i] * vec2[i];
      mag1 += vec1[i] * vec1[i];
      mag2 += vec2[i] * vec2[i];
    }

    mag1 = Math.sqrt(mag1);
    mag2 = Math.sqrt(mag2);

    if (mag1 === 0 || mag2 === 0) {
      return 0;
    }

    return dotProduct / (mag1 * mag2);
  }

  private kMeansClustering(
    vectors: number[][],
    k: number,
    maxIterations: number = 100
  ): number[] {
    // Initialize centroids randomly
    const centroids: number[][] = [];
    const used = new Set<number>();

    while (centroids.length < k) {
      const idx = Math.floor(Math.random() * vectors.length);
      if (!used.has(idx)) {
        centroids.push([...vectors[idx]]);
        used.add(idx);
      }
    }

    let assignments = new Array(vectors.length).fill(0);

    for (let iter = 0; iter < maxIterations; iter++) {
      // Assign vectors to nearest centroid
      const newAssignments = vectors.map((vector) => {
        let minDist = Infinity;
        let cluster = 0;

        centroids.forEach((centroid, idx) => {
          const dist = this.euclideanDistance(vector, centroid);
          if (dist < minDist) {
            minDist = dist;
            cluster = idx;
          }
        });

        return cluster;
      });

      // Check convergence
      if (JSON.stringify(assignments) === JSON.stringify(newAssignments)) {
        break;
      }

      assignments = newAssignments;

      // Update centroids
      centroids.forEach((centroid, idx) => {
        const clusterVectors = vectors.filter(
          (_, i) => assignments[i] === idx
        );

        if (clusterVectors.length > 0) {
          for (let dim = 0; dim < centroid.length; dim++) {
            centroid[dim] =
              clusterVectors.reduce((sum, vec) => sum + vec[dim], 0) /
              clusterVectors.length;
          }
        }
      });
    }

    return assignments;
  }

  private euclideanDistance(vec1: number[], vec2: number[]): number {
    let sum = 0;
    for (let i = 0; i < vec1.length; i++) {
      const diff = vec1[i] - vec2[i];
      sum += diff * diff;
    }
    return Math.sqrt(sum);
  }

  private async addSemanticHighlights(
    results: SemanticSearchResult[],
    query: string
  ): Promise<SemanticSearchResult[]> {
    // In production, use NLP to extract relevant passages
    // This is a placeholder
    return results;
  }
}

export default SemanticSearchService;
