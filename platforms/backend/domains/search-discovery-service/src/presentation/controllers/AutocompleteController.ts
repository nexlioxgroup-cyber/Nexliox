import { FastifyInstance, FastifyRequest } from 'fastify';
import { AutocompleteService } from '@application/services/AutocompleteService';
import { SearchRateLimitMiddleware } from '@infrastructure/middleware/RateLimitMiddleware';

interface AutocompleteQuery {
  q: string;
  type?: string;
  limit?: string;
}

export class AutocompleteController {
  private autocompleteService: AutocompleteService;
  private rateLimitMiddleware: SearchRateLimitMiddleware;

  constructor() {
    this.autocompleteService = new AutocompleteService();
    this.rateLimitMiddleware = new SearchRateLimitMiddleware();
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    // Apply rate limiting to autocomplete routes
    server.addHook('preHandler', (request, reply, done) => {
      if (request.routeOptions.url?.startsWith('/search/autocomplete')) {
        this.rateLimitMiddleware.applySearchRateLimit(request, reply, done);
      } else {
        done();
      }
    });

    // Autocomplete endpoint
    server.get('/search/autocomplete', async (request: FastifyRequest<{ Querystring: AutocompleteQuery }>, reply) => {
      try {
        const { q, type, limit } = request.query;
        
        if (!q) {
          return reply.status(400).send({ error: 'Query parameter "q" is required' });
        }
        
        const autocompleteRequest = {
          query: q,
          type,
          limit: limit ? parseInt(limit, 10) : undefined,
        };
        
        const results = await this.autocompleteService.getSuggestions(autocompleteRequest);
        return reply.send(results);
      } catch (error) {
        console.error('Autocomplete error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });
  }
}