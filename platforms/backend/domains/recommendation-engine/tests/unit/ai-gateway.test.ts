import { AiGatewayClient, RankResponse } from '../../src/infrastructure/ai/AiGatewayClient';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('AI Gateway Integration', () => {
  let aiGatewayClient: AiGatewayClient;

  beforeEach(() => {
    aiGatewayClient = new AiGatewayClient();
    mockedAxios.create.mockReturnThis();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('rankCandidates', () => {
    it('should successfully rank candidates', async () => {
      const candidates = [
        { id: 'item1', score: 0.8 },
        { id: 'item2', score: 0.7 }
      ];
      const context = { userId: 'user123' };
      const mockResponse: RankResponse = {
        rankedList: [
          { id: 'item1', score: 0.8, rank: 1 },
          { id: 'item2', score: 0.7, rank: 2 }
        ]
      };

      mockedAxios.post.mockResolvedValue({ data: mockResponse });

      const result = await aiGatewayClient.rankCandidates(candidates, context);

      expect(result).toEqual(mockResponse);
      expect(mockedAxios.post).toHaveBeenCalledWith('/ai/rank', {
        candidates,
        context
      });
    });

    it('should handle ranking errors gracefully', async () => {
      const candidates = [{ id: 'item1', score: 0.8 }];
      const context = { userId: 'user123' };

      mockedAxios.post.mockRejectedValue(new Error('Network error'));

      await expect(aiGatewayClient.rankCandidates(candidates, context))
        .rejects
        .toThrow('Network error');
    });
  });

  describe('enrichFeatures', () => {
    it('should successfully enrich features for content items', async () => {
      const contentItems = [
        { id: 'item1', title: 'Content 1' },
        { id: 'item2', title: 'Content 2' }
      ];
      const enrichedItems = [
        { id: 'item1', title: 'Content 1', features: { sentiment: 0.8 } },
        { id: 'item2', title: 'Content 2', features: { sentiment: 0.6 } }
      ];

      mockedAxios.post.mockResolvedValue({ data: enrichedItems });

      const result = await aiGatewayClient.enrichFeatures(contentItems);

      expect(result).toEqual(enrichedItems);
      expect(mockedAxios.post).toHaveBeenCalledWith('/ai/enrich-features', {
        contentItems
      });
    });

    it('should handle feature enrichment errors gracefully', async () => {
      const contentItems = [{ id: 'item1', title: 'Content 1' }];

      mockedAxios.post.mockRejectedValue(new Error('Service unavailable'));

      await expect(aiGatewayClient.enrichFeatures(contentItems))
        .rejects
        .toThrow('Service unavailable');
    });
  });

  describe('sendFeedback', () => {
    it('should successfully send feedback to AI Gateway', async () => {
      const feedback = {
        recommendationId: 'rec123',
        candidateId: 'item1',
        feedback: 'like',
        timestamp: new Date().toISOString()
      };

      mockedAxios.post.mockResolvedValue({});

      await expect(aiGatewayClient.sendFeedback(feedback)).resolves.not.toThrow();

      expect(mockedAxios.post).toHaveBeenCalledWith('/ai/feedback', feedback);
    });

    it('should handle feedback sending errors gracefully', async () => {
      const feedback = {
        recommendationId: 'rec123',
        candidateId: 'item1',
        feedback: 'like',
        timestamp: new Date().toISOString()
      };

      mockedAxios.post.mockRejectedValue(new Error('Timeout'));

      await expect(aiGatewayClient.sendFeedback(feedback))
        .rejects
        .toThrow('Timeout');
    });
  });

  describe('getModels', () => {
    it('should successfully retrieve available models', async () => {
      const mockModels = [
        { id: 'model1', name: 'Recommendation Model V1', version: '1.0', latencyClass: 'real-time' as const },
        { id: 'model2', name: 'Recommendation Model V2', version: '2.0', latencyClass: 'offline' as const }
      ];

      mockedAxios.get.mockResolvedValue({ data: mockModels });

      const result = await aiGatewayClient.getModels();

      expect(result).toEqual(mockModels);
      expect(mockedAxios.get).toHaveBeenCalledWith('/ai/models');
    });
  });

  describe('moderateContent', () => {
    it('should successfully moderate content', async () => {
      const content = 'User generated content';
      const mockResponse = {
        score: 0.1,
        labels: ['safe'],
        confidence: 0.95
      };

      mockedAxios.post.mockResolvedValue({ data: mockResponse });

      const result = await aiGatewayClient.moderateContent(content);

      expect(result).toEqual(mockResponse);
      expect(mockedAxios.post).toHaveBeenCalledWith('/ai/moderate', {
        content
      });
    });
  });

  describe('generateEmbedding', () => {
    it('should successfully generate embeddings', async () => {
      const text = 'Content to embed';
      const mockResponse = {
        vectorRef: 'vector123',
        vectorMeta: { dimensions: 512 }
      };

      mockedAxios.post.mockResolvedValue({ data: mockResponse });

      const result = await aiGatewayClient.generateEmbedding(text);

      expect(result).toEqual(mockResponse);
      expect(mockedAxios.post).toHaveBeenCalledWith('/ai/embeddings', {
        text
      });
    });
  });
});