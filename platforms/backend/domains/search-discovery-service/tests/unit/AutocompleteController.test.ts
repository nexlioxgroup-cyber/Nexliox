import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { AutocompleteController } from '@presentation/controllers/AutocompleteController';
import { AutocompleteService } from '@application/services/AutocompleteService';
import { AutocompleteSuggestion } from '@domain/models/AutocompleteSuggestion';

// Mock Fastify request and reply objects
const mockRequest = {
  query: {}
} as any;

const mockReply = {
  send: jest.fn(),
  status: jest.fn().mockReturnThis()
} as any;

// Mock the service
jest.mock('@application/services/AutocompleteService');

describe('AutocompleteController', () => {
  let autocompleteController: AutocompleteController;
  let mockService: jest.Mocked<AutocompleteService>;

  beforeEach(() => {
    // Create mock service
    mockService = new AutocompleteService() as jest.Mocked<AutocompleteService>;
    
    // Create controller with mock service
    autocompleteController = new AutocompleteController(mockService);
    
    // Clear mock calls
    mockReply.send.mockClear();
    mockReply.status.mockClear();
  });

  it('should handle autocomplete request', async () => {
    // Arrange
    mockRequest.query = {
      q: 'tech',
      type: 'posts',
      limit: '5'
    };
    
    const mockSuggestions = [
      new AutocompleteSuggestion('technology news', 'posts', 0.95),
      new AutocompleteSuggestion('technology trends', 'posts', 0.85)
    ];
    
    mockService.getSuggestions.mockResolvedValue(mockSuggestions);
    
    // Act
    await autocompleteController.autocomplete(mockRequest, mockReply);
    
    // Assert
    expect(mockService.getSuggestions).toHaveBeenCalledWith({
      query: 'tech',
      type: 'posts',
      limit: 5
    });
    expect(mockReply.send).toHaveBeenCalledWith(mockSuggestions);
  });

  it('should handle missing query parameter', async () => {
    // Arrange
    mockRequest.query = {
      type: 'posts',
      limit: '5'
    };
    
    // Act
    await autocompleteController.autocomplete(mockRequest, mockReply);
    
    // Assert
    expect(mockReply.status).toHaveBeenCalledWith(400);
    expect(mockReply.send).toHaveBeenCalledWith({ error: 'Query parameter "q" is required' });
  });

  it('should handle default limit', async () => {
    // Arrange
    mockRequest.query = {
      q: 'test'
    };
    
    const mockSuggestions = [
      new AutocompleteSuggestion('test suggestion', 'posts', 0.90)
    ];
    
    mockService.getSuggestions.mockResolvedValue(mockSuggestions);
    
    // Act
    await autocompleteController.autocomplete(mockRequest, mockReply);
    
    // Assert
    expect(mockService.getSuggestions).toHaveBeenCalledWith({
      query: 'test',
      limit: 10
    });
    expect(mockReply.send).toHaveBeenCalledWith(mockSuggestions);
  });

  it('should handle autocomplete service error', async () => {
    // Arrange
    mockRequest.query = {
      q: 'error',
      limit: '5'
    };
    
    mockService.getSuggestions.mockRejectedValue(new Error('Autocomplete failed'));
    
    // Act
    await autocompleteController.autocomplete(mockRequest, mockReply);
    
    // Assert
    expect(mockReply.status).toHaveBeenCalledWith(500);
    expect(mockReply.send).toHaveBeenCalledWith({ error: 'Autocomplete failed', details: 'Autocomplete failed' });
  });
});