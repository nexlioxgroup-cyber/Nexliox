import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SearchService } from '../../src/application/services/SearchService';
import { Client } from '@elastic/elasticsearch';
import { AiGatewayClient } from '../../src/infrastructure/clients/AiGatewayClient';

// Mock Elasticsearch client
jest.mock('@elastic/elasticsearch');

// Mock AI Gateway client
jest.mock('../../src/infrastructure/clients/AiGatewayClient');

describe('SearchService - Semantic Ranking', () => {
  let searchService: SearchService;
  let mockElasticsearch: jest.Mocked<Client>;
  let mockAiGatewayClient: jest.Mocked<AiGatewayClient>;

  beforeEach(() => {
    // Create mock Elasticsearch client
    mockElasticsearch = new Client({ node: 'http://localhost:9200' }) as jest.Mocked<Client>;
    
    // Create mock AI Gateway client
    mockAiGatewayClient = new AiGatewayClient() as jest.Mocked<AiGatewayClient>;
    
    // Create service with mocks
    searchService = new SearchService();
  });

  it('should perform semantic search with AI ranking', async () => {
    // Arrange
    const mockElasticsearchResponse = {
      hits: {
        hits: [
          {
            _id: '1',
            _source: {
              canonicalId: 'post-1',
              type: 'posts',
              text: 'Machine learning is a subset of artificial intelligence',
              privacyFlags: { searchVisibility: true },
            },
            _score: 0.85,
            highlight: {},
          },
          {
            _id: '2',
            _source: {
              canonicalId: 'post-2',
              type: 'posts',
              text: 'Deep learning uses neural networks with multiple layers',
              privacyFlags: { searchVisibility: true },
            },
            _score: 0.75,
            highlight: {},
          },
        ],
      },
    };

    const mockRankResponse = {
      rankedList: [
        {
          id: '2',
          score: 0.95,
        },
        {
          id: '1',
          score: 0.85,
        },
      ],
    };

    // Mock Elasticsearch search
    (mockElasticsearch.search as jest.Mock).mockResolvedValue(mockElasticsearchResponse);
    
    // Mock AI Gateway ranking
    mockAiGatewayClient.rankCandidates.mockResolvedValue(mockRankResponse);

    const request = {
      queryVector: [0.1, 0.2, 0.3, 0.4, 0.5],
      type: 'posts',
    };

    // Act
    const results = await searchService.semanticSearch(request);

    // Assert
    expect(results).toHaveLength(2);
    expect(results[0].id).toBe('2'); // Should be ranked first
    expect(results[0].score).toBe(0.95); // Should have updated score
    expect(results[1].id).toBe('1'); // Should be ranked second
    expect(mockAiGatewayClient.rankCandidates).toHaveBeenCalled();
  });

  it('should fallback to Elasticsearch results if AI ranking fails', async () => {
    // Arrange
    const mockElasticsearchResponse = {
      hits: {
        hits: [
          {
            _id: '1',
            _source: {
              canonicalId: 'post-1',
              type: 'posts',
              text: 'Machine learning is a subset of artificial intelligence',
              privacyFlags: { searchVisibility: true },
            },
            _score: 0.85,
            highlight: {},
          },
        ],
      },
    };

    // Mock Elasticsearch search
    (mockElasticsearch.search as jest.Mock).mockResolvedValue(mockElasticsearchResponse);
    
    // Mock AI Gateway ranking to fail
    mockAiGatewayClient.rankCandidates.mockRejectedValue(new Error('AI Gateway unavailable'));

    const request = {
      queryVector: [0.1, 0.2, 0.3, 0.4, 0.5],
      type: 'posts',
    };

    // Act
    const results = await searchService.semanticSearch(request);

    // Assert
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('1');
    expect(results[0].score).toBe(0.85);
    expect(mockAiGatewayClient.rankCandidates).toHaveBeenCalled();
  });
});