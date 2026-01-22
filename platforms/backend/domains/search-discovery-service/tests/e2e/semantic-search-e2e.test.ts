import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import fastify from 'fastify';
import { SearchService } from '../../src/application/services/SearchService';
import { SearchIndex } from '../../src/domain/models/SearchIndex';

describe('Semantic Search End-to-End Tests', () => {
  let app: any;
  let searchService: SearchService;

  beforeAll(async () => {
    // Create a test server
    app = fastify({ logger: false });
    
    // Initialize search service
    searchService = new SearchService();
    
    // Register semantic search route
    app.post('/search/semantic', async (request: any) => {
      const { queryVector, type, filters, page, size } = request.body;
      
      if (!queryVector || !Array.isArray(queryVector)) {
        return { error: 'queryVector is required and must be an array' };
      }
      
      try {
        const results = await searchService.semanticSearch({
          queryVector,
          type: type as any,
          filters: filters,
          page: page,
          size: size
        });
        return results;
      } catch (error) {
        return { error: (error as Error).message };
      }
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('should perform semantic search and return results', async () => {
    // Mock search service response
    jest.spyOn(searchService, 'semanticSearch').mockResolvedValue([
      {
        id: '1',
        canonicalId: 'doc-1',
        type: 'documents',
        text: 'Document about machine learning algorithms',
        score: 0.95,
        highlights: {}
      }
    ]);
    
    const payload = {
      queryVector: [0.1, 0.2, 0.3, 0.4, 0.5],
      size: 10
    };

    const response = await app.inject({
      method: 'POST',
      url: '/search/semantic',
      payload: payload
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBe(1);
    expect(results[0].canonicalId).toBe('doc-1');
    expect(results[0].text).toContain('machine learning');
  });

  it('should handle semantic search with filters', async () => {
    // Mock search service response
    jest.spyOn(searchService, 'semanticSearch').mockResolvedValue([
      {
        id: '2',
        canonicalId: 'research-1',
        type: 'research',
        text: 'Research paper on neural networks',
        score: 0.85,
        highlights: {}
      }
    ]);
    
    const payload = {
      queryVector: [0.5, 0.4, 0.3, 0.2, 0.1],
      filters: { category: 'ml' },
      size: 5
    };

    const response = await app.inject({
      method: 'POST',
      url: '/search/semantic',
      payload: payload
    });

    expect(response.statusCode).toBe(200);
    const results = response.json();
    expect(Array.isArray(results)).toBe(true);
    expect(results[0].type).toBe('research');
  });
});