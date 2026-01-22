import fastify from 'fastify';
import { VectorSimilarityService } from '../../src/application/services/VectorSimilarityService';
import { VectorDbClient, VectorSearchRequest, VectorSearchResult } from '../../src/infrastructure/vectordb/VectorDbClient';

describe('Vector Similarity Algorithms Integration', () => {
  let vectorSimilarityService: VectorSimilarityService;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Create service instance
    vectorSimilarityService = new VectorSimilarityService();
  });

  describe('Cosine Similarity Algorithm', () => {
    it('should calculate cosine similarity correctly', async () => {
      // Test vectors
      const vectorA = [1, 0, 1, 0, 1];
      const vectorB = [0, 1, 0, 1, 0];
      const vectorC = [1, 0, 1, 0, 1]; // Same as A

      // Calculate similarities
      const similarityAB = (vectorSimilarityService as any).calculateCosineSimilarity(vectorA, vectorB);
      const similarityAC = (vectorSimilarityService as any).calculateCosineSimilarity(vectorA, vectorC);

      // Orthogonal vectors should have 0 similarity
      expect(similarityAB).toBeCloseTo(0, 5);

      // Identical vectors should have 1 similarity
      expect(similarityAC).toBeCloseTo(1, 5);
    });

    it('should handle edge cases in cosine similarity', async () => {
      // Zero vector
      const zeroVector = [0, 0, 0];
      const normalVector = [1, 1, 1];

      const similarity = (vectorSimilarityService as any).calculateCosineSimilarity(zeroVector, normalVector);

      // Zero vector should result in 0 similarity
      expect(similarity).toBe(0);
    });
  });

  describe('Euclidean Distance Algorithm', () => {
    it('should calculate Euclidean distance correctly', async () => {
      // Test vectors
      const vectorA = [0, 0, 0];
      const vectorB = [1, 1, 1];
      const vectorC = [3, 4, 0];

      // Calculate distances
      const distanceAB = (vectorSimilarityService as any).calculateEuclideanDistance(vectorA, vectorB);
      const distanceAC = (vectorSimilarityService as any).calculateEuclideanDistance(vectorA, vectorC);

      // Distance between (0,0,0) and (1,1,1) should be sqrt(3)
      expect(distanceAB).toBeCloseTo(Math.sqrt(3), 5);

      // Distance between (0,0,0) and (3,4,0) should be 5
      expect(distanceAC).toBeCloseTo(5, 5);
    });

    it('should handle identical vectors in Euclidean distance', async () => {
      const vector = [1, 2, 3, 4, 5];

      const distance = (vectorSimilarityService as any).calculateEuclideanDistance(vector, vector);

      // Identical vectors should have 0 distance
      expect(distance).toBe(0);
    });
  });

  describe('Dot Product Algorithm', () => {
    it('should calculate dot product correctly', async () => {
      // Test vectors
      const vectorA = [1, 2, 3];
      const vectorB = [4, 5, 6];

      const dotProduct = (vectorSimilarityService as any).calculateDotProduct(vectorA, vectorB);

      // 1*4 + 2*5 + 3*6 = 4 + 10 + 18 = 32
      expect(dotProduct).toBe(32);
    });

    it('should handle orthogonal vectors in dot product', async () => {
      const vectorA = [1, 0];
      const vectorB = [0, 1];

      const dotProduct = (vectorSimilarityService as any).calculateDotProduct(vectorA, vectorB);

      // Orthogonal vectors should have 0 dot product
      expect(dotProduct).toBe(0);
    });
  });

  describe('Enhanced Vector Search', () => {
    it('should perform enhanced search with cosine similarity', async () => {
      // Mock vector DB client
      const mockVectorDbClient = {
        search: jest.fn().mockResolvedValue([
          {
            id: 'result-1',
            text: 'Sample text 1',
            vector: [0.1, 0.2, 0.3],
            score: 0.8,
            metadata: {}
          },
          {
            id: 'result-2',
            text: 'Sample text 2',
            vector: [0.4, 0.5, 0.6],
            score: 0.6,
            metadata: {}
          }
        ])
      };

      // Replace the vector DB client
      (vectorSimilarityService as any).vectorDbClient = mockVectorDbClient;

      // Create a search request
      const request: any = {
        queryVector: [0.1, 0.2, 0.3],
        topK: 10
      };

      // Perform enhanced search with cosine similarity
      const results = await vectorSimilarityService.enhancedSearch(request, 'cosine');

      // Verify the results
      expect(results.length).toBe(2);
      expect(results[0].id).toBe('result-1');
      expect(results[0].metadata).toHaveProperty('similarity_scores');
      expect(results[0].metadata?.similarity_scores).toHaveProperty('cosine');
      expect(results[0].metadata?.similarity_scores).toHaveProperty('euclidean');
      expect(results[0].metadata?.similarity_scores).toHaveProperty('dot_product');
      expect(results[0].metadata?.similarity_scores).toHaveProperty('primary');

      // Since query vector matches first result exactly, cosine similarity should be 1
      expect(results[0].metadata?.similarity_scores.cosine).toBeCloseTo(1, 5);
    });

    it('should perform enhanced search with Euclidean distance', async () => {
      // Mock vector DB client
      const mockVectorDbClient = {
        search: jest.fn().mockResolvedValue([
          {
            id: 'result-1',
            text: 'Sample text 1',
            vector: [1, 1, 1],
            score: 0.8,
            metadata: {}
          },
          {
            id: 'result-2',
            text: 'Sample text 2',
            vector: [2, 2, 2],
            score: 0.6,
            metadata: {}
          }
        ])
      };

      // Replace the vector DB client
      (vectorSimilarityService as any).vectorDbClient = mockVectorDbClient;

      // Create a search request
      const request: any = {
        queryVector: [1, 1, 1],
        topK: 10
      };

      // Perform enhanced search with Euclidean distance
      const results = await vectorSimilarityService.enhancedSearch(request, 'euclidean');

      // Verify the results
      expect(results.length).toBe(2);
      expect(results[0].id).toBe('result-1'); // Should be first since it's identical (distance = 0)

      // First result should have distance 0 (converted to similarity = 1)
      expect(results[0].metadata?.similarity_scores.euclidean).toBeCloseTo(0, 5);
      expect(results[0].metadata?.similarity_scores.primary).toBeCloseTo(1, 5);
    });

    it('should perform enhanced search with dot product', async () => {
      // Mock vector DB client
      const mockVectorDbClient = {
        search: jest.fn().mockResolvedValue([
          {
            id: 'result-1',
            text: 'Sample text 1',
            vector: [1, 2, 3],
            score: 0.8,
            metadata: {}
          },
          {
            id: 'result-2',
            text: 'Sample text 2',
            vector: [2, 3, 4],
            score: 0.6,
            metadata: {}
          }
        ])
      };

      // Replace the vector DB client
      (vectorSimilarityService as any).vectorDbClient = mockVectorDbClient;

      // Create a search request
      const request: any = {
        queryVector: [1, 2, 3],
        topK: 10
      };

      // Perform enhanced search with dot product
      const results = await vectorSimilarityService.enhancedSearch(request, 'dot_product');

      // Verify the results
      expect(results.length).toBe(2);
      expect(results[0].id).toBe('result-1'); // Should be first since it's identical

      // First result should have dot product of 14 (1*1 + 2*2 + 3*3 = 14)
      // Normalized to 0-1 range: (14 + 1) / 2 = 7.5 (but capped at 1)
      expect(results[0].metadata?.similarity_scores.dot_product).toBeCloseTo(14, 5);
    });
  });

  describe('Batch Search', () => {
    it('should perform batch search with multiple algorithms', async () => {
      // Mock vector DB client
      const mockVectorDbClient = {
        search: jest.fn()
          .mockResolvedValueOnce([
            {
              id: 'result-1',
              text: 'Sample text 1',
              vector: [0.1, 0.2, 0.3],
              score: 0.8,
              metadata: {}
            }
          ])
          .mockResolvedValueOnce([
            {
              id: 'result-2',
              text: 'Sample text 2',
              vector: [0.4, 0.5, 0.6],
              score: 0.6,
              metadata: {}
            }
          ])
      };

      // Replace the vector DB client
      (vectorSimilarityService as any).vectorDbClient = mockVectorDbClient;

      // Create search requests
      const requests: any[] = [
        {
          queryVector: [0.1, 0.2, 0.3],
          topK: 10
        },
        {
          queryVector: [0.4, 0.5, 0.6],
          topK: 10
        }
      ];

      // Perform batch search
      const results = await vectorSimilarityService.batchSearch(requests, 'cosine');

      // Verify the results
      expect(results.length).toBe(2);
      expect(results[0].length).toBe(1);
      expect(results[1].length).toBe(1);
      expect(results[0][0].id).toBe('result-1');
      expect(results[1][0].id).toBe('result-2');
    });
  });

  describe('Hybrid Search', () => {
    it('should perform hybrid search with metadata filtering', async () => {
      // Mock vector DB client
      const mockVectorDbClient = {
        search: jest.fn().mockResolvedValue([
          {
            id: 'result-1',
            text: 'Sample text 1',
            vector: [0.1, 0.2, 0.3],
            score: 0.8,
            metadata: {
              category: 'tech',
              author: 'john'
            }
          },
          {
            id: 'result-2',
            text: 'Sample text 2',
            vector: [0.4, 0.5, 0.6],
            score: 0.6,
            metadata: {
              category: 'science',
              author: 'jane'
            }
          }
        ])
      };

      // Replace the vector DB client
      (vectorSimilarityService as any).vectorDbClient = mockVectorDbClient;

      // Create a search request
      const request: any = {
        queryVector: [0.1, 0.2, 0.3],
        topK: 10
      };

      // Perform hybrid search with metadata filter
      const results = await vectorSimilarityService.hybridSearch(
        request,
        { category: 'tech' },
        'cosine'
      );

      // Verify the results
      expect(results.length).toBe(1);
      expect(results[0].id).toBe('result-1');
      expect(results[0].metadata?.category).toBe('tech');
    });
  });

  describe('Similarity Matrix', () => {
    it('should calculate similarity matrix for multiple vectors', async () => {
      // Test vectors
      const vectors = [
        [1, 0, 0], // Vector A
        [0, 1, 0], // Vector B
        [1, 0, 0]  // Vector C (same as A)
      ];

      // Calculate cosine similarity matrix
      const matrix = vectorSimilarityService.calculateSimilarityMatrix(vectors, 'cosine');

      // Verify matrix dimensions
      expect(matrix.length).toBe(3);
      expect(matrix[0].length).toBe(3);

      // Diagonal should be 1 (self-similarity)
      expect(matrix[0][0]).toBeCloseTo(1, 5);
      expect(matrix[1][1]).toBeCloseTo(1, 5);
      expect(matrix[2][2]).toBeCloseTo(1, 5);

      // A and B are orthogonal, so similarity should be 0
      expect(matrix[0][1]).toBeCloseTo(0, 5);
      expect(matrix[1][0]).toBeCloseTo(0, 5);

      // A and C are identical, so similarity should be 1
      expect(matrix[0][2]).toBeCloseTo(1, 5);
      expect(matrix[2][0]).toBeCloseTo(1, 5);
    });

    it('should calculate Euclidean distance matrix', async () => {
      // Test vectors
      const vectors = [
        [0, 0], // Vector A
        [3, 4], // Vector B (distance 5 from A)
        [0, 0]  // Vector C (same as A)
      ];

      // Calculate Euclidean distance matrix
      const matrix = vectorSimilarityService.calculateSimilarityMatrix(vectors, 'euclidean');

      // Verify matrix dimensions
      expect(matrix.length).toBe(3);
      expect(matrix[0].length).toBe(3);

      // Diagonal should be 0 (self-distance)
      expect(matrix[0][0]).toBeCloseTo(0, 5);
      expect(matrix[1][1]).toBeCloseTo(0, 5);
      expect(matrix[2][2]).toBeCloseTo(0, 5);

      // Distance between A and B should be 5
      expect(matrix[0][1]).toBeCloseTo(5, 5);
      expect(matrix[1][0]).toBeCloseTo(5, 5);

      // A and C are identical, so distance should be 0
      expect(matrix[0][2]).toBeCloseTo(0, 5);
      expect(matrix[2][0]).toBeCloseTo(0, 5);
    });
  });
});