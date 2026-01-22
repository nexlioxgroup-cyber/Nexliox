import { FastifyInstance, FastifyRequest } from 'fastify';
import { SearchService } from '@application/services/SearchService';
import { SearchRateLimitMiddleware } from '@infrastructure/middleware/RateLimitMiddleware';

interface SearchQuery {
  q: string;
  type?: string;
  filters?: string;
  page?: string;
  size?: string;
  lat?: string;  // Latitude for geo-search
  lon?: string;  // Longitude for geo-search
  radius?: string; // Radius for geo-search
  unit?: string;   // Unit for radius (km or mi)
  
  // Polygon-based geo-search parameters
  polygonPoints?: string; // JSON array of {lat, lon} points
  
  // Bounding box geo-search parameters
  topLeftLat?: string;
  topLeftLon?: string;
  bottomRightLat?: string;
  bottomRightLon?: string;
  
  // Geo-shape search parameters
  geoShapeType?: string;
  geoShapeCoordinates?: string;
  
  // Highlighting options
  highlightFields?: string; // Comma-separated list of fields to highlight
  highlightNumberOfFragments?: string;
  highlightFragmentSize?: string;
  highlightPreTags?: string; // Comma-separated list of pre tags
  highlightPostTags?: string; // Comma-separated list of post tags
  highlightEncoder?: string;
  highlightType?: string;
  highlightRequireFieldMatch?: string; // 'true' or 'false'
  highlightBoundaryChars?: string;
  highlightMaxAnalyzedOffset?: string;
  
  optimizeFor?: 'speed' | 'accuracy' | 'relevance'; // Optimization hint
  profileQuery?: string; // Enable query profiling
}

interface SemanticSearchBody {
  queryVector: number[];
  type?: string;
  filters?: Record<string, any>;
  page?: number;
  size?: number;
}

interface BulkIndexBody {
  contents: any[];
}

export class SearchController {
  private searchService: SearchService;
  private rateLimitMiddleware: SearchRateLimitMiddleware;

  constructor() {
    this.searchService = new SearchService();
    this.rateLimitMiddleware = new SearchRateLimitMiddleware();
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    // Apply rate limiting to all search routes
    server.addHook('preHandler', (request, reply, done) => {
      if (request.routeOptions.url?.startsWith('/search')) {
        this.rateLimitMiddleware.applySearchRateLimit(request, reply, done);
      } else {
        done();
      }
    });

    // Full-text search endpoint
    server.get('/search', {
      schema: {
        querystring: {
          type: 'object',
          properties: {
            q: { type: 'string' },
            type: { type: 'string' },
            filters: { type: 'string' },
            page: { type: 'string' },
            size: { type: 'string' },
            lat: { type: 'string' },
            lon: { type: 'string' },
            radius: { type: 'string' },
            unit: { type: 'string' },
            
            // Polygon-based geo-search parameters
            polygonPoints: { type: 'string' },
            
            // Bounding box geo-search parameters
            topLeftLat: { type: 'string' },
            topLeftLon: { type: 'string' },
            bottomRightLat: { type: 'string' },
            bottomRightLon: { type: 'string' },
            
            // Geo-shape search parameters
            geoShapeType: { type: 'string' },
            geoShapeCoordinates: { type: 'string' },
            
            // Highlighting options
            highlightFields: { type: 'string' },
            highlightNumberOfFragments: { type: 'string' },
            highlightFragmentSize: { type: 'string' },
            highlightPreTags: { type: 'string' },
            highlightPostTags: { type: 'string' },
            highlightEncoder: { type: 'string', enum: ['default', 'html'] },
            highlightType: { type: 'string', enum: ['unified', 'plain', 'fvh', 'postings'] },
            highlightRequireFieldMatch: { type: 'string', enum: ['true', 'false'] },
            highlightBoundaryChars: { type: 'string' },
            highlightMaxAnalyzedOffset: { type: 'string' },
            
            optimizeFor: { type: 'string', enum: ['speed', 'accuracy', 'relevance'] },
            profileQuery: { type: 'string', enum: ['true', 'false'] }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              results: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    canonicalId: { type: 'string' },
                    type: { type: 'string' },
                    text: { type: 'string' },
                    score: { type: 'number' },
                    highlights: { type: 'object' }
                  }
                }
              },
              total: { type: 'number' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: SearchQuery }>, reply) => {
      try {
        const { q, type, filters, page, size, lat, lon, radius, unit, 
                polygonPoints, topLeftLat, topLeftLon, bottomRightLat, bottomRightLon,
                geoShapeType, geoShapeCoordinates, optimizeFor, profileQuery,
                highlightFields, highlightNumberOfFragments, highlightFragmentSize,
                highlightPreTags, highlightPostTags, highlightEncoder, highlightType,
                highlightRequireFieldMatch, highlightBoundaryChars, highlightMaxAnalyzedOffset } = request.query;
        
        if (!q) {
          return reply.status(400).send({ error: 'Query parameter "q" is required' });
        }
        
        // Build geoFilter based on provided parameters
        let geoFilter;
        
        // Polygon-based geo-search
        if (polygonPoints) {
          try {
            geoFilter = {
              polygonPoints: JSON.parse(polygonPoints)
            };
          } catch (e) {
            console.warn('Invalid polygonPoints parameter:', polygonPoints);
          }
        }
        // Bounding box geo-search
        else if (topLeftLat && topLeftLon && bottomRightLat && bottomRightLon) {
          geoFilter = {
            topLeft: {
              lat: parseFloat(topLeftLat),
              lon: parseFloat(topLeftLon)
            },
            bottomRight: {
              lat: parseFloat(bottomRightLat),
              lon: parseFloat(bottomRightLon)
            }
          };
        }
        // Geo-shape search
        else if (geoShapeType && geoShapeCoordinates) {
          try {
            // Validate geoShapeType against allowed values
            const allowedTypes = ['envelope', 'polygon', 'multipolygon', 'linestring', 'multilinestring', 'geometrycollection', 'point', 'multipoint'];
            if (allowedTypes.includes(geoShapeType)) {
              geoFilter = {
                geoShape: {
                  type: geoShapeType as any, // Type assertion to satisfy TypeScript
                  coordinates: JSON.parse(geoShapeCoordinates)
                }
              };
            } else {
              console.warn('Invalid geoShapeType parameter:', geoShapeType);
            }
          } catch (e) {
            console.warn('Invalid geoShapeCoordinates parameter:', geoShapeCoordinates);
          }
        }
        // Point-based geo-search (existing functionality)
        else if (lat && lon) {
          geoFilter = {
            latitude: parseFloat(lat),
            longitude: parseFloat(lon),
            radius: radius ? parseFloat(radius) : 10, // Default 10km radius
            unit: (unit === 'km' || unit === 'mi') ? unit as 'km' | 'mi' : 'km'
          };
        }
        
        // Build highlightOptions based on provided parameters
        let highlightOptions: any = {};
        
        if (highlightFields || highlightNumberOfFragments || highlightFragmentSize || 
            highlightPreTags || highlightPostTags || highlightEncoder || highlightType ||
            highlightRequireFieldMatch || highlightBoundaryChars || highlightMaxAnalyzedOffset) {
          
          // Parse fields
          if (highlightFields) {
            highlightOptions.fields = highlightFields.split(',').map(field => field.trim());
          }
          
          // Parse numeric values
          if (highlightNumberOfFragments) {
            const num = parseInt(highlightNumberOfFragments, 10);
            if (!isNaN(num)) {
              highlightOptions.numberOfFragments = num;
            }
          }
          
          if (highlightFragmentSize) {
            const num = parseInt(highlightFragmentSize, 10);
            if (!isNaN(num)) {
              highlightOptions.fragmentSize = num;
            }
          }
          
          if (highlightMaxAnalyzedOffset) {
            const num = parseInt(highlightMaxAnalyzedOffset, 10);
            if (!isNaN(num)) {
              highlightOptions.maxAnalyzedOffset = num;
            }
          }
          
          // Parse tags
          if (highlightPreTags) {
            highlightOptions.preTags = highlightPreTags.split(',').map(tag => tag.trim());
          }
          
          if (highlightPostTags) {
            highlightOptions.postTags = highlightPostTags.split(',').map(tag => tag.trim());
          }
          
          // Parse other options
          if (highlightEncoder) {
            highlightOptions.encoder = highlightEncoder as 'default' | 'html';
          }
          
          if (highlightType) {
            highlightOptions.type = highlightType as 'unified' | 'plain' | 'fvh' | 'postings';
          }
          
          if (highlightRequireFieldMatch) {
            highlightOptions.requireFieldMatch = highlightRequireFieldMatch === 'true';
          }
          
          if (highlightBoundaryChars) {
            highlightOptions.boundaryChars = highlightBoundaryChars;
          }
        } else {
          highlightOptions = undefined;
        }
        
        const searchRequest = {
          query: q,
          type,
          filters: filters ? JSON.parse(filters) : undefined,
          page: page ? parseInt(page, 10) : undefined,
          size: size ? parseInt(size, 10) : undefined,
          optimizeFor: optimizeFor as 'speed' | 'accuracy' | 'relevance' | undefined,
          profileQuery: profileQuery === 'true',
          geoFilter,
          highlightOptions
        };
        
        const results = await this.searchService.search(searchRequest);
        return reply.send(results);
      } catch (error) {
        console.error('Search error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Semantic search endpoint
    server.post('/search/semantic', async (request: FastifyRequest<{ Body: SemanticSearchBody }>, reply) => {
      try {
        const { queryVector, type, filters, page, size } = request.body;
        
        if (!queryVector || !Array.isArray(queryVector)) {
          return reply.status(400).send({ error: 'queryVector is required and must be an array' });
        }
        
        const searchRequest = {
          queryVector,
          type,
          filters,
          page,
          size,
        };
        
        const results = await this.searchService.semanticSearch(searchRequest);
        return reply.send(results);
      } catch (error) {
        console.error('Semantic search error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Bulk index endpoint
    server.post('/search/bulk-index', async (request: FastifyRequest<{ Body: BulkIndexBody }>, reply) => {
      try {
        const { contents } = request.body;
        
        if (!contents || !Array.isArray(contents)) {
          return reply.status(400).send({ error: 'contents is required and must be an array' });
        }
        
        // In a real implementation, this would process the bulk indexing
        // For now, we'll just return a success response
        return reply.send({ message: 'Bulk indexing queued successfully', count: contents.length });
      } catch (error) {
        console.error('Bulk index error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });
  }
}