import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SearchService } from '../../src/application/services/SearchService';
import { AiGatewayClient } from '../../src/infrastructure/clients/AiGatewayClient';
import { VectorDbClient, VectorSearchResult } from '../../src/infrastructure/vectordb/VectorDbClient';
import { Client } from '@elastic/elasticsearch';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('../../src/infrastructure/clients/AiGatewayClient');
jest.mock('../../src/infrastructure/vectordb/VectorDbClient');

describe('VectorDbSearchIntegration', () => {
  let searchService: SearchService;
  let mockAiGatewayClient: jest.Mocked<AiGatewayClient>;
  let mockVectorDbClient: jest.Mocked<VectorDbClient>;
  let mockElasticsearch: jest.Mocked<Client>;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Create mock instances
    mockAiGatewayClient = new AiGatewayClient() as jest.Mocked<AiGatewayClient>;
    mockVectorDbClient = new VectorDbClient() as jest.Mocked<VectorDbClient>;
    mockElasticsearch = new Client({}) as jest.Mocked<Client>;

    // Mock the constructors to return our mocks
    (AiGatewayClient as jest.Mock).mockImplementation(() => mockAiGatewayClient);
    (VectorDbClient as jest.Mock).mockImplementation(() => mockVectorDbClient);
    (Client as jest.Mock).mockImplementation(() => mockElasticsearch);

    // Create the search service
    searchService = new SearchService();
  });

  it('should use Vector DB for semantic search when available', async () => {
    // Arrange
    const queryVector = Array(768).fill(0.1);
    const mockVectorResults: VectorSearchResult[] = [
      {
        id: 'content-123',
        vector: Array(768).fill(0.2),
        score: 0.95,
      },
      {
        id: 'content-456',
        vector: Array(768).fill(0.3),
        score: 0.87,
      }
    ];

    const mockEsResponse: any = {
      docs: [
        {
          _id: 'content-123',
          found: true,
          _source: {
            canonicalId: 'canonical-123',
            type: 'posts',
            text: 'This is the first test content',
          }
        },
        {
          _id: 'content-456',
          found: true,
          _source: {
            canonicalId: 'canonical-456',
            type: 'posts',
            text: 'This is the second test content',
          }
        }
      ]
    };

    const mockRankResponse = {
      rankedList: [
        { id: 'content-123', score: 0.98 },
        { id: 'content-456', score: 0.85 },
      ]
    };

    mockVectorDbClient.search.mockResolvedValue(mockVectorResults);
    mockElasticsearch.mget.mockResolvedValue(mockEsResponse);
    mockAiGatewayClient.rankCandidates.mockResolvedValue(mockRankResponse);

    // Act
    const results = await searchService.semanticSearch({
      queryVector,
      type: 'posts',
      size: 10,
    });

    // Assert
    expect(mockVectorDbClient.search).toHaveBeenCalled();
    expect(mockElasticsearch.mget).toHaveBeenCalled();
    expect(mockAiGatewayClient.rankCandidates).toHaveBeenCalled();
    expect(results).toHaveLength(2);
    expect(results[0].id).toBe('content-123');
    expect(results[0].score).toBe(0.98);
  });

  it('should fall back to Elasticsearch when Vector DB fails', async () => {
    // Arrange
    const queryVector = Array(768).fill(0.1);
    const mockEsResponse: any = {
      hits: {
        hits: [
          {
            _id: 'content-123',
            _score: 0.95,
            _source: {
              canonicalId: 'canonical-123',
              type: 'posts',
              text: 'This is the first test content',
            },
            highlight: {}
          }
        ]
      }
    };

    const mockRankResponse = {
      rankedList: [
        { id: 'content-123', score: 0.95 },
      ]
    };

    mockVectorDbClient.search.mockRejectedValue(new Error('Vector DB connection failed'));
    mockElasticsearch.search.mockResolvedValue(mockEsResponse);
    mockAiGatewayClient.rankCandidates.mockResolvedValue(mockRankResponse);

    // Act
    const results = await searchService.semanticSearch({
      queryVector,
      type: 'posts',
      size: 10,
    });

    // Assert
    expect(mockVectorDbClient.search).toHaveBeenCalled();
    expect(mockElasticsearch.search).toHaveBeenCalled();
    expect(mockAiGatewayClient.rankCandidates).toHaveBeenCalled();
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('content-123');
  });

  it('should return Vector DB results when AI ranking fails', async () => {
    // Arrange
    const queryVector = Array(768).fill(0.1);
    const mockVectorResults: VectorSearchResult[] = [
      {
        id: 'content-123',
        vector: Array(768).fill(0.2),
        score: 0.95,
      }
    ];

    const mockEsResponse: any = {
      docs: [
        {
          _id: 'content-123',
          found: true,
          _source: {
            canonicalId: 'canonical-123',
            type: 'posts',
            text: 'This is the first test content',
          }
        }
      ]
    };

    mockVectorDbClient.search.mockResolvedValue(mockVectorResults);
    mockElasticsearch.mget.mockResolvedValue(mockEsResponse);
    mockAiGatewayClient.rankCandidates.mockRejectedValue(new Error('AI Gateway connection failed'));

    // Act
    const results = await searchService.semanticSearch({
      queryVector,
      type: 'posts',
      size: 10,
    });

    // Assert
    expect(mockVectorDbClient.search).toHaveBeenCalled();
    expect(mockElasticsearch.mget).toHaveBeenCalled();
    expect(mockAiGatewayClient.rankCandidates).toHaveBeenCalled();
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('content-123');
    expect(results[0].score).toBe(0.95);
  });
});