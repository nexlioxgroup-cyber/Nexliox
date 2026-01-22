import { VectorDbClient, VectorSearchRequest, VectorSearchResult } from '@infrastructure/vectordb/VectorDbClient';

export class VectorSimilarityService {
  private vectorDbClient: VectorDbClient;

  constructor() {
    this.vectorDbClient = new VectorDbClient();
  }

  /**
   * Enhanced vector search with multiple similarity algorithms
   * @param request Vector search request
   * @param algorithm Similarity algorithm to use
   * @returns Enhanced search results with multiple similarity scores
   */
  async enhancedSearch(
    request: VectorSearchRequest,
    algorithm: 'cosine' | 'euclidean' | 'dot_product' | 'jaccard' = 'cosine'
  ): Promise<VectorSearchResult[]> {
    try {
      // Get base results from vector DB
      const baseResults = await this.vectorDbClient.search(request);
      
      // Enhance results with additional similarity calculations
      const enhancedResults: VectorSearchResult[] = [];
      
      for (const result of baseResults) {
        // Calculate additional similarity metrics
        const cosineSimilarity = this.calculateCosineSimilarity(request.queryVector, result.vector);
        const euclideanDistance = this.calculateEuclideanDistance(request.queryVector, result.vector);
        const dotProduct = this.calculateDotProduct(request.queryVector, result.vector);
        
        // Create enhanced result with multiple similarity scores
        enhancedResults.push({
          ...result,
          metadata: {
            ...result.metadata,
            similarity_scores: {
              cosine: cosineSimilarity,
              euclidean: euclideanDistance,
              dot_product: dotProduct,
              // Use the specified algorithm as the primary score
              primary: this.getPrimaryScore(cosineSimilarity, euclideanDistance, dotProduct, algorithm)
            },
            algorithm_used: algorithm
          },
          // Update the primary score based on the selected algorithm
          score: this.getPrimaryScore(cosineSimilarity, euclideanDistance, dotProduct, algorithm)
        });
      }
      
      // Sort results by primary score (descending for similarity, ascending for distance)
      return enhancedResults.sort((a, b) => {
        if (algorithm === 'euclidean') {
          // For Euclidean distance, lower is better
          return (a.score || 0) - (b.score || 0);
        } else {
          // For other algorithms, higher is better
          return (b.score || 0) - (a.score || 0);
        }
      });
    } catch (error) {
      console.error('Enhanced vector search failed:', error);
      throw new Error(`Enhanced vector search failed: ${error}`);
    }
  }

  /**
   * Calculate cosine similarity between two vectors
   * @param vectorA First vector
   * @param vectorB Second vector
   * @returns Cosine similarity (0-1)
   */
  calculateCosineSimilarity(vectorA: number[], vectorB: number[]): number {
    if (vectorA.length !== vectorB.length) {
      throw new Error('Vectors must have the same length');
    }
    
    // Calculate dot product
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;
    
    for (let i = 0; i < vectorA.length; i++) {
      dotProduct += vectorA[i] * vectorB[i];
      magnitudeA += vectorA[i] * vectorA[i];
      magnitudeB += vectorB[i] * vectorB[i];
    }
    
    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);
    
    if (magnitudeA === 0 || magnitudeB === 0) {
      return 0;
    }
    
    return dotProduct / (magnitudeA * magnitudeB);
  }

  /**
   * Calculate Euclidean distance between two vectors
   * @param vectorA First vector
   * @param vectorB Second vector
   * @returns Euclidean distance
   */
  calculateEuclideanDistance(vectorA: number[], vectorB: number[]): number {
    if (vectorA.length !== vectorB.length) {
      throw new Error('Vectors must have the same length');
    }
    
    let sum = 0;
    for (let i = 0; i < vectorA.length; i++) {
      const diff = vectorA[i] - vectorB[i];
      sum += diff * diff;
    }
    
    return Math.sqrt(sum);
  }

  /**
   * Calculate dot product of two vectors
   * @param vectorA First vector
   * @param vectorB Second vector
   * @returns Dot product
   */
  calculateDotProduct(vectorA: number[], vectorB: number[]): number {
    if (vectorA.length !== vectorB.length) {
      throw new Error('Vectors must have the same length');
    }
    
    let dotProduct = 0;
    for (let i = 0; i < vectorA.length; i++) {
      dotProduct += vectorA[i] * vectorB[i];
    }
    
    return dotProduct;
  }

  /**
   * Get primary score based on selected algorithm
   * @param cosine Cosine similarity
   * @param euclidean Euclidean distance
   * @param dotProduct Dot product
   * @param algorithm Selected algorithm
   * @returns Primary score
   */
  private getPrimaryScore(
    cosine: number,
    euclidean: number,
    dotProduct: number,
    algorithm: string
  ): number {
    switch (algorithm) {
      case 'cosine':
        return cosine;
      case 'euclidean':
        // Convert distance to similarity (lower distance = higher similarity)
        return 1 / (1 + euclidean);
      case 'dot_product':
        // Normalize dot product to 0-1 range (assuming normalized vectors)
        return (dotProduct + 1) / 2;
      default:
        return cosine;
    }
  }

  /**
   * Batch vector search with enhanced similarity calculations
   * @param requests Array of vector search requests
   * @param algorithm Similarity algorithm to use
   * @returns Array of enhanced search results
   */
  async batchSearch(
    requests: VectorSearchRequest[],
    algorithm: 'cosine' | 'euclidean' | 'dot_product' | 'jaccard' = 'cosine'
  ): Promise<VectorSearchResult[][]> {
    const results: VectorSearchResult[][] = [];
    
    for (const request of requests) {
      const result = await this.enhancedSearch(request, algorithm);
      results.push(result);
    }
    
    return results;
  }

  /**
   * Hybrid search combining vector similarity with metadata filtering
   * @param request Vector search request
   * @param metadataFilters Metadata filters to apply
   * @param algorithm Similarity algorithm to use
   * @returns Filtered and enhanced search results
   */
  async hybridSearch(
    request: VectorSearchRequest,
    metadataFilters: Record<string, any>,
    algorithm: 'cosine' | 'euclidean' | 'dot_product' | 'jaccard' = 'cosine'
  ): Promise<VectorSearchResult[]> {
    // Get enhanced results
    const results = await this.enhancedSearch(request, algorithm);
    
    // Apply metadata filters
    return results.filter(result => {
      if (!result.metadata) return true;
      
      for (const [key, value] of Object.entries(metadataFilters)) {
        if (result.metadata[key] !== value) {
          return false;
        }
      }
      
      return true;
    });
  }

  /**
   * Calculate similarity between multiple vectors
   * @param vectors Array of vectors
   * @param algorithm Similarity algorithm to use
   * @returns Similarity matrix
   */
  calculateSimilarityMatrix(
    vectors: number[][],
    algorithm: 'cosine' | 'euclidean' | 'dot_product' = 'cosine'
  ): number[][] {
    const matrix: number[][] = [];
    
    for (let i = 0; i < vectors.length; i++) {
      matrix[i] = [];
      for (let j = 0; j < vectors.length; j++) {
        if (i === j) {
          matrix[i][j] = algorithm === 'euclidean' ? 0 : 1;
        } else {
          let similarity = 0;
          switch (algorithm) {
            case 'cosine':
              similarity = this.calculateCosineSimilarity(vectors[i], vectors[j]);
              break;
            case 'euclidean':
              similarity = this.calculateEuclideanDistance(vectors[i], vectors[j]);
              break;
            case 'dot_product':
              similarity = this.calculateDotProduct(vectors[i], vectors[j]);
              break;
          }
          matrix[i][j] = similarity;
        }
      }
    }
    
    return matrix;
  }
}