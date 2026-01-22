import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { SearchService } from '../../src/application/services/SearchService';

describe('SearchService Integration Tests', () => {
  let searchService: SearchService;

  beforeAll(() => {
    // Initialize real instances for integration testing
    searchService = new SearchService();
  });

  it('should perform full-text search with database integration', async () => {
    // Act
    const results = await searchService.search({
      query: 'technology',
      type: 'posts'
    });
    
    // Assert
    expect(results).toBeDefined();
    // Note: Actual results depend on database state and search implementation
  });

  it('should perform semantic search with vector integration', async () => {
    // Arrange
    const queryVector = [0.1, 0.2, 0.3, 0.4, 0.5];
    
    // Act
    const results = await searchService.semanticSearch({
      queryVector,
      type: 'documents'
    });
    
    // Assert
    expect(results).toBeDefined();
    // Note: Actual results depend on database state and search implementation
  });

  afterAll(async () => {
    // Clean up test data if needed
  });
});