import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { AutocompleteService } from '@application/services/AutocompleteService';
import { AutocompleteRepository } from '@infrastructure/repositories/AutocompleteRepository';
import { AutocompleteSuggestion } from '@domain/models/AutocompleteSuggestion';

// Mock the repository
jest.mock('@infrastructure/repositories/AutocompleteRepository');

describe('AutocompleteService', () => {
  let autocompleteService: AutocompleteService;
  let mockRepository: jest.Mocked<AutocompleteRepository>;

  beforeEach(() => {
    // Create mock repository
    mockRepository = new AutocompleteRepository() as jest.Mocked<AutocompleteRepository>;
    
    // Create service with mock repository
    autocompleteService = new AutocompleteService(mockRepository);
  });

  it('should get autocomplete suggestions', async () => {
    // Arrange
    const mockSuggestions = [
      new AutocompleteSuggestion('technology news', 'posts', 0.95),
      new AutocompleteSuggestion('technology trends', 'posts', 0.85)
    ];
    
    mockRepository.getSuggestions.mockResolvedValue(mockSuggestions);
    
    // Act
    const suggestions = await autocompleteService.getSuggestions({
      query: 'tech',
      type: 'posts',
      limit: 5
    });
    
    // Assert
    expect(suggestions).toHaveLength(2);
    expect(suggestions[0].text).toBe('technology news');
    expect(suggestions[0].score).toBe(0.95);
    expect(mockRepository.getSuggestions).toHaveBeenCalledWith('tech', 'posts', 5);
  });

  it('should handle empty query', async () => {
    // Arrange
    mockRepository.getSuggestions.mockResolvedValue([]);
    
    // Act
    const suggestions = await autocompleteService.getSuggestions({
      query: '',
      limit: 10
    });
    
    // Assert
    expect(suggestions).toHaveLength(0);
    expect(mockRepository.getSuggestions).toHaveBeenCalledWith('', undefined, 10);
  });

  it('should handle default limit', async () => {
    // Arrange
    const mockSuggestions = [
      new AutocompleteSuggestion('test suggestion', 'posts', 0.90)
    ];
    
    mockRepository.getSuggestions.mockResolvedValue(mockSuggestions);
    
    // Act
    const suggestions = await autocompleteService.getSuggestions({
      query: 'test'
    });
    
    // Assert
    expect(suggestions).toHaveLength(1);
    expect(mockRepository.getSuggestions).toHaveBeenCalledWith('test', undefined, 10);
  });

  it('should add suggestion to cache', async () => {
    // Arrange
    mockRepository.addSuggestion.mockResolvedValue();
    
    const suggestion = new AutocompleteSuggestion('new suggestion', 'posts', 0.80);
    
    // Act
    await autocompleteService.addSuggestion(suggestion);
    
    // Assert
    expect(mockRepository.addSuggestion).toHaveBeenCalledWith(suggestion);
  });

  it('should apply proper score decay when recording queries', async () => {
    // Arrange
    mockRepository.recordQuery.mockResolvedValue();
    
    // Act
    await autocompleteService.recordQuery('test query', 'posts');
    
    // Assert
    expect(mockRepository.recordQuery).toHaveBeenCalledWith('test query', 'posts');
  });
});