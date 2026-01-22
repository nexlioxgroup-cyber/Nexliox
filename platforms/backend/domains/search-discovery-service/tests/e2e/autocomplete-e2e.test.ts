import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import fastify from 'fastify';
import { AutocompleteService } from '@application/services/AutocompleteService';
import { AutocompleteSuggestion } from '@domain/models/AutocompleteSuggestion';

describe('Autocomplete Service End-to-End Tests', () => {
  let app: any;
  let autocompleteService: AutocompleteService;

  beforeAll(async () => {
    // Create a test server
    app = fastify({ logger: false });
    
    // Initialize autocomplete service
    autocompleteService = new AutocompleteService();
    
    // Register autocomplete route
    app.get('/search/autocomplete', async (request: any) => {
      const { q, type, limit } = request.query;
      
      try {
        const suggestions = await autocompleteService.getSuggestions({
          query: q,
          type: type as any,
          limit: limit ? parseInt(limit, 10) : 10
        });
        return suggestions;
      } catch (error) {
        return { error: (error as Error).message };
      }
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('should provide autocomplete suggestions', async () => {
    // Mock autocomplete service response
    jest.spyOn(autocompleteService, 'getSuggestions').mockResolvedValue([
      new AutocompleteSuggestion('technology news', 'posts', 0.95),
      new AutocompleteSuggestion('technology trends', 'posts', 0.85)
    ]);
    
    const response = await app.inject({
      method: 'GET',
      url: '/search/autocomplete?q=tech&limit=5'
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBe(2);
    expect(results[0].text).toBe('technology news');
    expect(results[0].score).toBe(0.95);
  });

  it('should handle autocomplete with type filtering', async () => {
    // Mock autocomplete service response
    jest.spyOn(autocompleteService, 'getSuggestions').mockResolvedValue([
      new AutocompleteSuggestion('tech conference', 'events', 0.90)
    ]);
    
    const response = await app.inject({
      method: 'GET',
      url: '/search/autocomplete?q=tech&type=events&limit=3'
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
    expect(results[0].type).toBe('events');
  });

  it('should handle empty query gracefully', async () => {
    // Mock autocomplete service response
    jest.spyOn(autocompleteService, 'getSuggestions').mockResolvedValue([]);
    
    const response = await app.inject({
      method: 'GET',
      url: '/search/autocomplete?q=&limit=5'
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBe(0);
  });
});