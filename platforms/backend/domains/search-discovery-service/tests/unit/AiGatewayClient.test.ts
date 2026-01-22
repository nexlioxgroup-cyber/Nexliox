import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { AiGatewayClient, EmbeddingRequest, ModerationRequest } from '../../src/infrastructure/clients/AiGatewayClient';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('AiGatewayClient', () => {
  let aiGatewayClient: AiGatewayClient;

  beforeEach(() => {
    mockedAxios.create = jest.fn(() => mockedAxios);
    aiGatewayClient = new AiGatewayClient();
  });

  it('should generate embeddings', async () => {
    // Arrange
    const mockResponse = {
      data: {
        vectorRef: 'vector-123',
        vectorMeta: { dimensions: 768 }
      }
    };
    
    mockedAxios.post.mockResolvedValue(mockResponse);
    
    const request: EmbeddingRequest = {
      text: 'This is a test text for embedding generation'
    };

    // Act
    const response = await aiGatewayClient.generateEmbeddings(request);

    // Assert
    expect(response.vectorRef).toBe('vector-123');
    expect(response.vectorMeta).toEqual({ dimensions: 768 });
    expect(mockedAxios.post).toHaveBeenCalledWith('/ai/embeddings', request);
  });

  it('should moderate content', async () => {
    // Arrange
    const mockResponse = {
      data: {
        score: 0.1,
        labels: ['safe'],
        confidence: 0.95
      }
    };
    
    mockedAxios.post.mockResolvedValue(mockResponse);
    
    const request: ModerationRequest = {
      content: 'This is safe content'
    };

    // Act
    const response = await aiGatewayClient.moderateContent(request);

    // Assert
    expect(response.score).toBe(0.1);
    expect(response.labels).toEqual(['safe']);
    expect(response.confidence).toBe(0.95);
    expect(mockedAxios.post).toHaveBeenCalledWith('/ai/moderate', request);
  });

  it('should handle embedding generation errors', async () => {
    // Arrange
    mockedAxios.post.mockRejectedValue(new Error('Network error'));
    
    const request: EmbeddingRequest = {
      text: 'This is a test text'
    };

    // Act & Assert
    await expect(aiGatewayClient.generateEmbeddings(request)).rejects.toThrow('Failed to generate embeddings');
  });

  it('should handle content moderation errors', async () => {
    // Arrange
    mockedAxios.post.mockRejectedValue(new Error('Network error'));
    
    const request: ModerationRequest = {
      content: 'This is test content'
    };

    // Act & Assert
    await expect(aiGatewayClient.moderateContent(request)).rejects.toThrow('Failed to moderate content');
  });
});