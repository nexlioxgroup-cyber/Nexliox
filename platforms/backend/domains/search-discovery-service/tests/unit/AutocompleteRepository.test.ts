import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { AutocompleteRepository } from '@infrastructure/repositories/AutocompleteRepository';
import { AutocompleteSuggestion } from '@domain/models/AutocompleteSuggestion';

// Mock the Redis client
const mockRedisClient = {
  zadd: jest.fn(),
  zrevrange: jest.fn(),
  expire: jest.fn()
};

// Mock the Redis module
jest.mock('@infrastructure/cache', () => ({
  getRedisClient: () => mockRedisClient
}));

describe('AutocompleteRepository', () => {
  let repository: AutocompleteRepository;

  beforeEach(() => {
    repository = new AutocompleteRepository();
    mockRedisClient.zadd.mockClear();
    mockRedisClient.zrevrange.mockClear();
    mockRedisClient.expire.mockClear();
  });

  it('should add a suggestion', async () => {
    // Arrange
    const suggestion = new AutocompleteSuggestion('test suggestion', 'posts', 0.95);
    mockRedisClient.zadd.mockResolvedValue(1);
    
    // Act
    await repository.addSuggestion(suggestion);
    
    // Assert
    expect(mockRedisClient.zadd).toHaveBeenCalled();
  });

  it('should get suggestions', async () => {
    // Arrange
    const mockSuggestions = [
      'test suggestion|posts|0.95',
      'test topic|posts|0.85'
    ];
    
    mockRedisClient.zrevrange.mockResolvedValue(mockSuggestions);
    
    // Act
    const suggestions = await repository.getSuggestions('test', 'posts', 10);
    
    // Assert
    expect(suggestions).toHaveLength(2);
    expect(suggestions[0].text).toBe('test suggestion');
    expect(suggestions[0].type).toBe('posts');
    expect(suggestions[0].score).toBe(0.95);
    expect(mockRedisClient.zrevrange).toHaveBeenCalled();
  });

  it('should handle empty suggestions', async () => {
    // Arrange
    mockRedisClient.zrevrange.mockResolvedValue([]);
    
    // Act
    const suggestions = await repository.getSuggestions('nonexistent', undefined, 5);
    
    // Assert
    expect(suggestions).toHaveLength(0);
    expect(mockRedisClient.zrevrange).toHaveBeenCalled();
  });

  it('should set expiration for suggestions', async () => {
    // Arrange
    mockRedisClient.expire.mockResolvedValue(1);
    
    // Act
    await repository.setExpiration('autocomplete:test', 3600);
    
    // Assert
    expect(mockRedisClient.expire).toHaveBeenCalledWith('autocomplete:test', 3600);
  });
});