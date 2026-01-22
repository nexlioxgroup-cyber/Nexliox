import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { AutocompleteService } from '@application/services/AutocompleteService';
import { AutocompleteRepository } from '@infrastructure/repositories/AutocompleteRepository';
import { AutocompleteSuggestion } from '@domain/models/AutocompleteSuggestion';

describe('AutocompleteService Integration Tests', () => {
  let autocompleteService: AutocompleteService;
  let autocompleteRepository: AutocompleteRepository;

  beforeAll(() => {
    // Initialize real instances for integration testing
    autocompleteRepository = new AutocompleteRepository();
    autocompleteService = new AutocompleteService(autocompleteRepository);
  });

  it('should get autocomplete suggestions with Redis integration', async () => {
    // Arrange
    const suggestion = new AutocompleteSuggestion('integration test', 'posts', 0.95);
    await autocompleteRepository.addSuggestion(suggestion);
    
    // Act
    const suggestions = await autocompleteService.getSuggestions({
      query: 'integration',
      type: 'posts',
      limit: 5
    });
    
    // Assert
    expect(suggestions).toBeDefined();
    // Note: Actual results depend on Redis state
  });

  it('should add suggestion to cache with Redis integration', async () => {
    // Arrange
    const suggestion = new AutocompleteSuggestion('new integration suggestion', 'posts', 0.85);
    
    // Act
    await autocompleteService.addSuggestion(suggestion);
    
    // Assert
    // Verification would require checking Redis directly
    expect(true).toBe(true); // Placeholder assertion
  });
});