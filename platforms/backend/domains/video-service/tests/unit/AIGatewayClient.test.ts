import { AIGatewayClient } from '../../src/infrastructure/services/AIGatewayClient';

// Mock axios
jest.mock('axios');
const mockAxios = require('axios');

describe('AIGatewayClient', () => {
  let aiGatewayClient: AIGatewayClient;
  const baseUrl = 'https://ai.nexliox.com';
  const apiKey = 'test-api-key';

  beforeEach(() => {
    aiGatewayClient = new AIGatewayClient(baseUrl, apiKey);
    mockAxios.post.mockReset();
  });

  describe('constructor', () => {
    it('should create an AI Gateway client with correct properties', () => {
      expect(aiGatewayClient).toBeDefined();
    });
  });

  describe('moderateContent', () => {
    it('should call the moderate content endpoint and return the result', async () => {
      const mockResponse = {
        data: {
          score: 0.1,
          labels: ['safe'],
          confidence: 0.95
        }
      };
      
      mockAxios.post.mockResolvedValue(mockResponse);
      
      const result = await aiGatewayClient.moderateContent('Test content');
      
      expect(mockAxios.post).toHaveBeenCalledWith(
        `${baseUrl}/moderate/content`,
        { content: 'Test content' },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 5000
        }
      );
      
      expect(result).toEqual({
        score: 0.1,
        labels: ['safe'],
        confidence: 0.95
      });
    });

    it('should handle errors when moderating content', async () => {
      mockAxios.post.mockRejectedValue(new Error('Network error'));
      
      await expect(aiGatewayClient.moderateContent('Test content')).rejects.toThrow('Network error');
    });
  });

  describe('generateCaptions', () => {
    it('should call the captions endpoint and return the result', async () => {
      const mockResponse = {
        data: {
          captions: 'Test captions',
          transcripts: 'Test transcript',
          language: 'en'
        }
      };
      
      mockAxios.post.mockResolvedValue(mockResponse);
      
      const result = await aiGatewayClient.generateCaptions('media-ref-123', 'en');
      
      expect(mockAxios.post).toHaveBeenCalledWith(
        `${baseUrl}/captions`,
        { mediaRef: 'media-ref-123', language: 'en' },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );
      
      expect(result).toEqual({
        captions: 'Test captions',
        transcripts: 'Test transcript',
        language: 'en'
      });
    });

    it('should use default language when not provided', async () => {
      const mockResponse = {
        data: {
          captions: 'Test captions',
          transcripts: 'Test transcript',
          language: 'en'
        }
      };
      
      mockAxios.post.mockResolvedValue(mockResponse);
      
      await aiGatewayClient.generateCaptions('media-ref-123');
      
      expect(mockAxios.post).toHaveBeenCalledWith(
        `${baseUrl}/captions`,
        { mediaRef: 'media-ref-123', language: 'en' },
        expect.any(Object)
      );
    });
  });

  describe('analyzeVideoContent', () => {
    it('should call the video analysis endpoint and return the result', async () => {
      const mockResponse = {
        data: {
          objects: [{ name: 'person', confidence: 0.9, boundingBox: {} }],
          scenes: [{ description: 'outdoor scene', timestamp: 10 }],
          activities: [{ name: 'walking', confidence: 0.8, timestamp: 15 }],
          explicitContent: [{ label: 'violence', confidence: 0.1, timestamp: 20 }]
        }
      };
      
      mockAxios.post.mockResolvedValue(mockResponse);
      
      const result = await aiGatewayClient.analyzeVideoContent('media-ref-123');
      
      expect(mockAxios.post).toHaveBeenCalledWith(
        `${baseUrl}/analyze/video`,
        { mediaRef: 'media-ref-123' },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000
        }
      );
      
      expect(result).toEqual({
        objects: [{ name: 'person', confidence: 0.9, boundingBox: {} }],
        scenes: [{ description: 'outdoor scene', timestamp: 10 }],
        activities: [{ name: 'walking', confidence: 0.8, timestamp: 15 }],
        explicitContent: [{ label: 'violence', confidence: 0.1, timestamp: 20 }]
      });
    });
  });

  describe('generateSmartPreviews', () => {
    it('should call the smart previews endpoint and return the result', async () => {
      const mockResponse = {
        data: {
          previews: [
            { start: 10, end: 20, description: 'Preview 1', confidence: 0.9 },
            { start: 30, end: 40, description: 'Preview 2', confidence: 0.8 }
          ]
        }
      };
      
      mockAxios.post.mockResolvedValue(mockResponse);
      
      const result = await aiGatewayClient.generateSmartPreviews('media-ref-123', 120);
      
      expect(mockAxios.post).toHaveBeenCalledWith(
        `${baseUrl}/previews/smart`,
        { mediaRef: 'media-ref-123', duration: 120 },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        }
      );
      
      expect(result).toEqual([
        { start: 10, end: 20, description: 'Preview 1', confidence: 0.9 },
        { start: 30, end: 40, description: 'Preview 2', confidence: 0.8 }
      ]);
    });
  });
});