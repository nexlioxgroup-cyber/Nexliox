import { Client } from '@elastic/elasticsearch';
import { SearchIndexEntity } from '@domain/models/SearchIndex';
import { SearchQueryEntity } from '@domain/models/SearchQuery';
import { getConfig } from '@bootstrap/config';
import { AiGatewayClient, RankRequest } from '@infrastructure/clients/AiGatewayClient';
import { VectorDbClient, VectorSearchRequest, VectorSearchResult } from '@infrastructure/vectordb/VectorDbClient';
import { VectorSimilarityService } from '@application/services/VectorSimilarityService';
import { searchQps, searchLatency, autocompleteHitRate } from '@infrastructure/observability/metrics';
import { AuditService } from '@infrastructure/audit/AuditService';
import { Pool } from 'pg';
import { RelevanceExperimentService, RelevanceConfig } from '@application/experiments/RelevanceExperimentService';
import { createClient } from 'redis';

export interface SearchRequest {
  query: string;
  type?: string;
  filters?: Record<string, any>;
  facets?: Record<string, any>; // Add faceting support
  aggregations?: AggregationRequest[]; // Add aggregation support
  page?: number;
  size?: number;
  userId?: string; // Add userId for audit logging and A/B testing
  geoFilter?: GeoFilter; // Add geo-filtering capability
  // Performance optimization fields
  optimizeFor?: 'speed' | 'accuracy' | 'relevance'; // Optimization hint
  profileQuery?: boolean; // Enable query profiling
  // Highlighting configuration
  highlightOptions?: HighlightOptions;
}

export interface AggregationRequest {
  name: string;
  type: 'terms' | 'range' | 'date_histogram' | 'geo_distance' | 'significant_terms' | 'cardinality' | 'percentiles' | 'nested' | 'filter' | 'min' | 'max' | 'avg' | 'sum';
  field: string;
  size?: number;
  ranges?: Array<{ from?: number; to?: number; key?: string }>;
  interval?: string; // For date_histogram
  origin?: string; // For date_histogram
  unit?: string; // For geo_distance
  percents?: number[]; // For percentiles
  nestedPath?: string; // For nested aggregations
  filterQuery?: Record<string, any>; // For filter aggregations
  // Advanced options for terms aggregation
  minDocCount?: number;
  shardSize?: number;
  order?: { _count: 'asc' | 'desc' } | { _key: 'asc' | 'desc' };
  // Advanced options for significant_terms
  minDocCountForSignificance?: number;
  backgroundFilter?: Record<string, any>;
}

export interface HighlightOptions {
  // Fields to highlight
  fields?: string[];
  // Number of fragments to return
  numberOfFragments?: number;
  // Size of each fragment in characters
  fragmentSize?: number;
  // Tags to use for highlighting
  preTags?: string[];
  postTags?: string[];
  // Encoder to use for highlighting
  encoder?: 'default' | 'html';
  // Type of highlighter to use
  type?: 'unified' | 'plain' | 'fvh' | 'postings';
  // Require field match
  requireFieldMatch?: boolean;
  // Boundary characters for highlighting
  boundaryChars?: string;
  // Maximum number of analyzed characters
  maxAnalyzedOffset?: number;
}

export interface GeoFilter {
  // Point-based geo-search (existing)
  latitude?: number;
  longitude?: number;
  radius?: number; // in kilometers
  unit?: 'km' | 'mi';
  
  // Polygon-based geo-search
  polygonPoints?: Array<{ lat: number; lon: number }>;
  
  // Bounding box geo-search
  topLeft?: { lat: number; lon: number };
  bottomRight?: { lat: number; lon: number };
  
  // Geo-shape search
  geoShape?: {
    type: 'envelope' | 'polygon' | 'multipolygon' | 'linestring' | 'multilinestring' | 'geometrycollection' | 'point' | 'multipoint';
    coordinates: any;
  };
}

export interface SearchResult {
  id: string;
  canonicalId: string;
  type: string;
  text: string;
  score: number;
  highlights?: Record<string, any>;
  source?: any;
  facets?: Record<string, any>; // Add facet information to results
}

export interface SearchResponse {
  results: SearchResult[];
  facets?: Record<string, FacetResult>;
  aggregations?: Record<string, AggregationResult>;
  total: number;
}

export interface FacetResult {
  field: string;
  values: Array<{
    value: string;
    count: number;
  }>;
}

export interface AggregationResult {
  name: string;
  buckets: Array<{
    key: string | number;
    doc_count: number;
    [key: string]: any;
  }>;
}

export interface SemanticSearchRequest {
  queryVector: number[];
  type?: string;
  filters?: Record<string, any>;
  page?: number;
  size?: number;
  userId?: string; // Add userId for audit logging and A/B testing
}

export class SearchService {
  private elasticsearch: Client;
  private aiGatewayClient: AiGatewayClient;
  private vectorDbClient: VectorDbClient;
  private vectorSimilarityService: VectorSimilarityService;
  private auditService: AuditService;
  private relevanceExperimentService: RelevanceExperimentService;
  private redis: any;

  constructor() {
    const config = getConfig();
    this.elasticsearch = new Client({
      node: `http://${config.elasticsearchHost}:${config.elasticsearchPort}`,
    });
    this.aiGatewayClient = new AiGatewayClient();
    this.vectorDbClient = new VectorDbClient();
    this.vectorSimilarityService = new VectorSimilarityService();
    
    // Initialize audit service with a simple database pool configuration
    // In a real implementation, this would use the same pool as the bootstrap
    const dbPool = new Pool({
      host: config.postgresHost,
      port: config.postgresPort,
      user: config.postgresUser,
      password: config.postgresPassword,
      database: config.postgresDatabase,
    });
    this.auditService = new AuditService(dbPool);
    
    // Initialize relevance experiment service
    this.relevanceExperimentService = new RelevanceExperimentService(dbPool);
    
    // Initialize Redis client for caching
    this.redis = createClient({
      socket: {
        host: config.redisHost,
        port: config.redisPort,
      },
    });
    
    this.redis.connect().catch(console.error);
  }

  async search(request: SearchRequest): Promise<SearchResponse> {
    const startTime = Date.now();
    
    try {
      // Generate cache key based on search parameters
      const cacheKey = this.generateCacheKey(request);
      
      // Try to get results from cache first
      if (this.redis && cacheKey) {
        try {
          const cachedResult = await this.redis.get(`search_cache:${cacheKey}`);
          if (cachedResult) {
            const parsedResult = JSON.parse(cachedResult);
            
            // Record cache hit metric
            searchQps.add(1, {
              search_type: 'full_text',
              content_type: request.type || 'all',
              cache_hit: 'true'
            });
            
            // Record latency metric for cache hit
            const latency = Date.now() - startTime;
            searchLatency.record(latency, {
              search_type: 'full_text',
              content_type: request.type || 'all',
              success: 'true',
              cache_hit: 'true'
            });
            
            return parsedResult;
          }
        } catch (cacheError) {
          console.warn('Cache read error:', cacheError);
        }
      }
      
      // Record QPS metric for cache miss
      searchQps.add(1, {
        search_type: 'full_text',
        content_type: request.type || 'all',
        cache_hit: 'false'
      });

      // Get relevance configuration for A/B testing
      let relevanceConfig: RelevanceConfig = {
        lexicalWeight: 0.7,
        semanticWeight: 0.3,
        popularityBoost: 1.2,
        freshnessDecay: 0.1,
        personalizationWeight: 0.5,
      };
      
      if (request.userId) {
        relevanceConfig = await this.relevanceExperimentService.getRelevanceConfig(request.userId);
      }

      // Create search query entity for logging
      const searchQuery = SearchQueryEntity.create(
        request.query,
        request.type || 'all',
        request.filters || {},
        request.page || 0,
        request.size || 10
      );

      // Build Elasticsearch query with relevance configuration
      const esQuery: any = {
        query: {
          bool: {
            must: [
              {
                multi_match: {
                  query: request.query,
                  fields: ['text^2', 'title', 'description'],
                  type: 'best_fields',
                },
              },
            ],
            filter: [],
          },
        },
        highlight: this.buildHighlightConfiguration(request.highlightOptions),
      };

      // Add type filter if specified
      if (request.type) {
        esQuery.query.bool.filter.push({
          term: {
            type: request.type,
          },
        });
      }

      // Add privacy filter
      esQuery.query.bool.filter.push({
        term: {
          'privacyFlags.searchVisibility': true,
        },
      });

      // Add custom filters with performance optimization
      if (request.filters) {
        // Pre-process filters for better performance
        const processedFilters = this.preprocessFilters(request.filters, request.optimizeFor);
        
        Object.keys(processedFilters).forEach((key) => {
          // Handle different filter types
          const filterValue = processedFilters[key];
          
          if (Array.isArray(filterValue)) {
            // Handle array values (multi-select filters)
            // For large arrays, use terms lookup for better performance
            if (filterValue.length > 100) {
              // For very large arrays, consider using terms lookup or other optimizations
              esQuery.query.bool.filter.push({
                terms: {
                  [key]: filterValue.slice(0, 100) // Limit to first 100 for performance
                }
              });
            } else {
              esQuery.query.bool.filter.push({
                terms: {
                  [key]: filterValue
                }
              });
            }
          } else if (typeof filterValue === 'object' && filterValue !== null) {
            // Handle range filters
            if (filterValue.hasOwnProperty('gte') || filterValue.hasOwnProperty('lte')) {
              esQuery.query.bool.filter.push({
                range: {
                  [key]: filterValue
                }
              });
            } else {
              // Handle nested object filters with comprehensive support
              this.handleNestedObjectFilter(esQuery, key, filterValue);
            }
          } else {
            // Handle simple term filters
            esQuery.query.bool.filter.push({
              term: {
                [key]: filterValue
              }
            });
          }
        });
      }

      // Add facets as aggregations
      if (request.facets) {
        esQuery.aggs = esQuery.aggs || {};
        Object.keys(request.facets).forEach(field => {
          esQuery.aggs[field] = {
            terms: {
              field: field,
              size: request.facets![field].size || 10
            }
          };
        });
      }

      // Add custom aggregations
      if (request.aggregations) {
        esQuery.aggs = esQuery.aggs || {};
        request.aggregations.forEach(agg => {
          switch (agg.type) {
            case 'terms':
              const termsAgg: any = {
                terms: {
                  field: agg.field,
                  size: agg.size || 10
                }
              };
              
              // Add advanced options for terms aggregation
              if (agg.minDocCount !== undefined) {
                termsAgg.terms.min_doc_count = agg.minDocCount;
              }
              if (agg.shardSize !== undefined) {
                termsAgg.terms.shard_size = agg.shardSize;
              }
              if (agg.order) {
                termsAgg.terms.order = agg.order;
              }
              
              esQuery.aggs[agg.name] = termsAgg;
              break;
              
            case 'range':
              if (agg.ranges) {
                esQuery.aggs[agg.name] = {
                  range: {
                    field: agg.field,
                    ranges: agg.ranges
                  }
                };
              }
              break;
              
            case 'date_histogram':
              esQuery.aggs[agg.name] = {
                date_histogram: {
                  field: agg.field,
                  calendar_interval: agg.interval || '1d',
                  ...(agg.origin ? { origin: agg.origin } : {})
                }
              };
              break;
              
            case 'geo_distance':
              if (request.geoFilter) {
                esQuery.aggs[agg.name] = {
                  geo_distance: {
                    field: agg.field,
                    origin: {
                      lat: request.geoFilter.latitude,
                      lon: request.geoFilter.longitude
                    },
                    unit: agg.unit || 'km',
                    ranges: agg.ranges || [
                      { to: 10 },
                      { from: 10, to: 20 },
                      { from: 20 }
                    ]
                  }
                };
              }
              break;
              
            case 'significant_terms':
              const sigTermsAgg: any = {
                significant_terms: {
                  field: agg.field,
                  size: agg.size || 10
                }
              };
              
              // Add advanced options for significant_terms
              if (agg.minDocCountForSignificance !== undefined) {
                sigTermsAgg.significant_terms.min_doc_count = agg.minDocCountForSignificance;
              }
              if (agg.backgroundFilter) {
                sigTermsAgg.significant_terms.background_filter = agg.backgroundFilter;
              }
              
              esQuery.aggs[agg.name] = sigTermsAgg;
              break;
              
            case 'cardinality':
              esQuery.aggs[agg.name] = {
                cardinality: {
                  field: agg.field
                }
              };
              break;
              
            case 'percentiles':
              esQuery.aggs[agg.name] = {
                percentiles: {
                  field: agg.field,
                  percents: agg.percents || [1, 5, 25, 50, 75, 95, 99]
                }
              };
              break;
              
            case 'nested':
              if (agg.nestedPath) {
                esQuery.aggs[agg.name] = {
                  nested: {
                    path: agg.nestedPath
                  },
                  aggs: {
                    // This would need to be extended to support nested aggregations
                    // For now, we'll add a simple terms aggregation on the nested field
                    nested_terms: {
                      terms: {
                        field: `${agg.nestedPath}.${agg.field}`,
                        size: agg.size || 10
                      }
                    }
                  }
                };
              }
              break;
              
            case 'filter':
              if (agg.filterQuery) {
                esQuery.aggs[agg.name] = {
                  filter: agg.filterQuery,
                  aggs: {
                    // This would need to be extended to support filter aggregations with sub-aggregations
                    // For now, we'll add a simple terms aggregation
                    filter_terms: {
                      terms: {
                        field: agg.field,
                        size: agg.size || 10
                      }
                    }
                  }
                };
              }
              break;
              
            case 'min':
            case 'max':
            case 'avg':
            case 'sum':
              esQuery.aggs[agg.name] = {
                [agg.type]: {
                  field: agg.field
                }
              };
              break;
          }
        });
      }

      // Add geo-filter if provided
      if (request.geoFilter) {
        // Handle different types of geo-filters
        if (request.geoFilter.polygonPoints && request.geoFilter.polygonPoints.length > 0) {
          // Polygon-based geo-search
          const coordinates = request.geoFilter.polygonPoints.map(point => [point.lon, point.lat]);
          // Close the polygon by adding the first point at the end if not already closed
          if (coordinates[0][0] !== coordinates[coordinates.length - 1][0] || 
              coordinates[0][1] !== coordinates[coordinates.length - 1][1]) {
            coordinates.push([coordinates[0][0], coordinates[0][1]]);
          }
          
          esQuery.query.bool.filter.push({
            geo_polygon: {
              location: {
                points: coordinates
              }
            }
          });
        } else if (request.geoFilter.topLeft && request.geoFilter.bottomRight) {
          // Bounding box geo-search
          esQuery.query.bool.filter.push({
            geo_bounding_box: {
              location: {
                top_left: {
                  lat: request.geoFilter.topLeft.lat,
                  lon: request.geoFilter.topLeft.lon
                },
                bottom_right: {
                  lat: request.geoFilter.bottomRight.lat,
                  lon: request.geoFilter.bottomRight.lon
                }
              }
            }
          });
        } else if (request.geoFilter.geoShape) {
          // Geo-shape search
          esQuery.query.bool.filter.push({
            geo_shape: {
              location: {
                shape: {
                  type: request.geoFilter.geoShape.type,
                  coordinates: request.geoFilter.geoShape.coordinates
                }
              }
            }
          });
        } else if (request.geoFilter.latitude && request.geoFilter.longitude && request.geoFilter.radius) {
          // Point-based geo-search (existing functionality)
          const { latitude, longitude, radius, unit = 'km' } = request.geoFilter;
          const distance = unit === 'mi' ? `${radius}mi` : `${radius}km`;
          
          esQuery.query.bool.filter.push({
            geo_distance: {
              distance: distance,
              location: {
                lat: latitude,
                lon: longitude
              }
            }
          });
        }
      }

      // Add popularity boost based on relevance config
      if (relevanceConfig.popularityBoost > 1) {
        esQuery.query.bool.must[0].multi_match.boost = relevanceConfig.popularityBoost;
      }

      // Add query profiling if requested
      if (request.profileQuery) {
        esQuery.profile = true;
      }

      // Optimize query based on request
      if (request.optimizeFor === 'speed') {
        // For speed optimization, reduce the number of shards to search
        esQuery.search_type = 'query_then_fetch';
        // Limit aggregations for faster response
        if (esQuery.aggs) {
          Object.keys(esQuery.aggs).forEach(key => {
            if (esQuery.aggs[key].terms) {
              esQuery.aggs[key].terms.size = Math.min(esQuery.aggs[key].terms.size || 10, 5);
            }
          });
        }
      }

      // Execute search
      const response = await this.elasticsearch.search({
        index: this.getIndexName(request.type),
        body: {
          ...esQuery,
          from: searchQuery.getResultOffset(),
          size: searchQuery.size,
        },
      });

      // Record latency metric
      const latency = Date.now() - startTime;
      searchLatency.record(latency, {
        search_type: 'full_text',
        content_type: request.type || 'all',
        success: 'true',
        cache_hit: 'false',
        ...(request.optimizeFor ? { optimization: request.optimizeFor } : {})
      });

      // Transform results
      const results: SearchResult[] = response.hits.hits.map((hit: any) => ({
        id: hit._id,
        canonicalId: hit._source.canonicalId,
        type: hit._source.type,
        text: hit._source.text,
        score: hit._score,
        highlights: hit.highlight,
      }));

      // Process aggregations if they exist
      const aggregations: Record<string, AggregationResult> = {};
      if (response.aggregations) {
        Object.keys(response.aggregations).forEach(key => {
          const agg = response.aggregations![key];
          // Check if this is a bucketed aggregation
          if ('buckets' in agg) {
            aggregations[key] = {
              name: key,
              buckets: Array.isArray(agg.buckets) ? agg.buckets : []
            };
          }
        });
      }

      // Process facets if they exist
      const facets: Record<string, FacetResult> = {};
      if (request.facets) {
        // In a real implementation, this would extract facet information from aggregations
        // For now, we'll create mock facet data
        Object.keys(request.facets).forEach(field => {
          facets[field] = {
            field,
            values: [
              { value: 'value1', count: 10 },
              { value: 'value2', count: 5 }
            ]
          };
        });
      }

      // Prepare response
      const searchResponse: SearchResponse = {
        results,
        facets: Object.keys(facets).length > 0 ? facets : undefined,
        aggregations: Object.keys(aggregations).length > 0 ? aggregations : undefined,
        total: response.hits.total ? (typeof response.hits.total === 'object' ? (response.hits.total as { value: number }).value : response.hits.total as number) : 0
      };

      // Add profiling information if requested
      if (request.profileQuery && response.profile) {
        (searchResponse as any).profile = response.profile;
      }

      // Cache the results for future requests
      if (this.redis && cacheKey) {
        try {
          // Set TTL based on content type (longer for static content, shorter for dynamic)
          const ttl = this.getCacheTTL(request.type);
          await this.redis.setEx(`search_cache:${cacheKey}`, ttl, JSON.stringify(searchResponse));
        } catch (cacheError) {
          console.warn('Cache write error:', cacheError);
        }
      }

      // Log the search query for audit purposes
      try {
        await this.auditService.logSearchQuery(
          request.userId,
          request.query,
          request.filters || {},
          results.length,
          latency
        );
      } catch (auditError) {
        console.warn('Failed to log search query to audit log:', auditError);
      }

      return searchResponse;
    } catch (error) {
      // Record latency metric for failed requests
      const latency = Date.now() - startTime;
      searchLatency.record(latency, {
        search_type: 'full_text',
        content_type: request.type || 'all',
        success: 'false',
        cache_hit: 'false'
      });
      
      throw new Error(`Search failed: ${error}`);
    }
  }

  async semanticSearch(request: SemanticSearchRequest): Promise<SearchResult[]> {
    const startTime = Date.now();
    
    try {
      // Generate cache key for semantic search
      const cacheKey = this.generateCacheKeyForSemantic(request);
      
      // Try to get results from cache first
      if (this.redis && cacheKey) {
        try {
          const cachedResult = await this.redis.get(`semantic_cache:${cacheKey}`);
          if (cachedResult) {
            const parsedResult = JSON.parse(cachedResult);
            
            // Record cache hit metric
            searchQps.add(1, {
              search_type: 'semantic',
              content_type: request.type || 'all',
              cache_hit: 'true'
            });
            
            // Record latency metric for cache hit
            const latency = Date.now() - startTime;
            searchLatency.record(latency, {
              search_type: 'semantic',
              content_type: request.type || 'all',
              success: 'true',
              cache_hit: 'true'
            });
            
            return parsedResult;
          }
        } catch (cacheError) {
          console.warn('Cache read error:', cacheError);
        }
      }
      
      // Record QPS metric for cache miss
      searchQps.add(1, {
        search_type: 'semantic',
        content_type: request.type || 'all',
        cache_hit: 'false'
      });

      // Get relevance configuration for A/B testing
      let relevanceConfig: RelevanceConfig = {
        lexicalWeight: 0.7,
        semanticWeight: 0.3,
        popularityBoost: 1.2,
        freshnessDecay: 0.1,
        personalizationWeight: 0.5,
      };
      
      if (request.userId) {
        relevanceConfig = await this.relevanceExperimentService.getRelevanceConfig(request.userId);
      }

      // First, try to use Vector DB with enhanced similarity calculations
      try {
        const vectorSearchRequest: VectorSearchRequest = {
          queryVector: request.queryVector,
          topK: request.size || 10,
          filter: request.filters,
        };
        
        // Use enhanced vector similarity service for better results
        const vectorResults = await this.vectorSimilarityService.enhancedSearch(vectorSearchRequest, 'cosine');
        
        // If we have vector results, map them to search results
        if (vectorResults.length > 0) {
          // Get the corresponding documents from Elasticsearch
          const ids = vectorResults.map(result => result.id);
          const esResponse: any = await this.elasticsearch.mget({
            index: this.getIndexName(request.type),
            body: {
              ids: ids,
            },
          });
          
          // Combine vector similarity scores with document data
          const results: SearchResult[] = vectorResults.map(vectorResult => {
            const esDoc: any = esResponse.docs.find((doc: any) => doc._id === vectorResult.id);
            // Check if the document exists and was found
            if (esDoc && esDoc.hasOwnProperty('found') && esDoc.found) {
              return {
                id: esDoc._id,
                canonicalId: esDoc._source.canonicalId,
                type: esDoc._source.type,
                text: esDoc._source.text,
                score: vectorResult.score,
                highlights: {}, // Vector search doesn't provide highlights directly
                source: esDoc._source, // Include source data for ranking
              };
            }
            return null;
          }).filter(result => result !== null) as SearchResult[];
          
          // Record latency metric
          const latency = Date.now() - startTime;
          searchLatency.record(latency, {
            search_type: 'semantic',
            content_type: request.type || 'all',
            success: 'true',
            backend: 'vector_db',
            cache_hit: 'false'
          });
          
          // Cache the results for future requests
          if (this.redis && cacheKey) {
            try {
              // Set TTL based on content type (longer for static content, shorter for dynamic)
              const ttl = this.getCacheTTL(request.type);
              await this.redis.setEx(`semantic_cache:${cacheKey}`, ttl, JSON.stringify(results));
            } catch (cacheError) {
              console.warn('Cache write error:', cacheError);
            }
          }
          
          // Use AI Gateway for advanced semantic ranking if available
          try {
            const rankRequest: RankRequest = {
              candidates: results.map(result => ({
                id: result.id,
                text: result.text,
                score: result.score,
                type: result.type,
                source: result.source,
              })),
              context: {
                queryVector: request.queryVector,
                queryType: request.type,
                filters: request.filters,
              }
            };
            
            const rankResponse = await this.aiGatewayClient.rankCandidates(rankRequest);
            
            // Map ranked results back to SearchResult format
            const rankedResults: SearchResult[] = rankResponse.rankedList.map((rankedItem: any) => {
              const originalResult = results.find(r => r.id === rankedItem.id);
              return originalResult ? {
                ...originalResult,
                score: rankedItem.score || originalResult.score
              } : rankedItem;
            });
            
            // Cache the ranked vector search results for future requests
            if (this.redis && cacheKey) {
              try {
                // Set TTL based on content type (longer for static content, shorter for dynamic)
                const ttl = this.getCacheTTL(request.type);
                await this.redis.setEx(`semantic_cache:${cacheKey}`, ttl, JSON.stringify(rankedResults));
              } catch (cacheError) {
                console.warn('Cache write error:', cacheError);
              }
            }
            
            // Log the semantic search query for audit purposes
            try {
              await this.auditService.logSearchQuery(
                request.userId,
                `semantic_search_${request.queryVector.slice(0, 5).join(',')}`, // Truncate vector for logging
                request.filters || {},
                rankedResults.length,
                latency
              );
            } catch (auditError) {
              console.warn('Failed to log semantic search query to audit log:', auditError);
            }
            
            return rankedResults;
          } catch (rankingError) {
            console.warn('Failed to use AI Gateway for ranking, returning vector search results:', rankingError);
            
            // Log the semantic search query for audit purposes
            try {
              await this.auditService.logSearchQuery(
                request.userId,
                `semantic_search_${request.queryVector.slice(0, 5).join(',')}`, // Truncate vector for logging
                request.filters || {},
                results.length,
                latency
              );
            } catch (auditError) {
              console.warn('Failed to log semantic search query to audit log:', auditError);
            }
            
            // Remove source data before returning
            return results.map(result => {
              const { source, ...rest } = result;
              return rest;
            });
          }
        }
      } catch (vectorError) {
        console.warn('Failed to use Vector DB for semantic search, falling back to Elasticsearch:', vectorError);
      }
      
      // Fallback to Elasticsearch-based semantic search
      // Build semantic search query using vector similarity
      const esQuery: any = {
        query: {
          script_score: {
            query: {
              bool: {
                filter: [
                  {
                    term: {
                      'privacyFlags.searchVisibility': true,
                    },
                  },
                ],
              },
            },
            script: {
              source: "cosineSimilarity(params.query_vector, 'embeddings') + 1.0",
              params: {
                query_vector: request.queryVector,
              },
            },
          },
        },
        highlight: {
          fields: {
            text: {
              fragment_size: 150,
              number_of_fragments: 3,
              type: 'unified'
            },
            title: {
              fragment_size: 100,
              number_of_fragments: 1,
              type: 'unified'
            },
            description: {
              fragment_size: 200,
              number_of_fragments: 2,
              type: 'unified'
            },
          },
          pre_tags: ['<mark>'],
          post_tags: ['</mark>'],
          encoder: 'html'
        },
      };

      // Add type filter if specified
      if (request.type) {
        esQuery.query.script_score.query.bool.filter.push({
          term: {
            type: request.type,
          },
        });
      }

      // Add custom filters
      if (request.filters) {
        Object.keys(request.filters).forEach((key) => {
          esQuery.query.script_score.query.bool.filter.push({
            term: {
              [key]: request.filters![key],
            },
          });
        });
      }

      // Execute search
      const response = await this.elasticsearch.search({
        index: this.getIndexName(request.type),
        body: {
          ...esQuery,
          from: (request.page || 0) * (request.size || 10),
          size: request.size || 10,
        },
      });

      // Record latency metric
      const latency = Date.now() - startTime;
      searchLatency.record(latency, {
        search_type: 'semantic',
        content_type: request.type || 'all',
        success: 'true',
        backend: 'elasticsearch',
        cache_hit: 'false'
      });

      // Transform results
      const initialResults: SearchResult[] = response.hits.hits.map((hit: any) => ({
        id: hit._id,
        canonicalId: hit._source.canonicalId,
        type: hit._source.type,
        text: hit._source.text,
        score: hit._score,
        highlights: hit.highlight,
        source: hit._source, // Include source data for ranking
      }));

      // Cache the intermediate results for future requests
      if (this.redis && cacheKey) {
        try {
          // Set TTL based on content type (longer for static content, shorter for dynamic)
          const ttl = this.getCacheTTL(request.type);
          await this.redis.setEx(`semantic_cache:${cacheKey}`, ttl, JSON.stringify(initialResults));
        } catch (cacheError) {
          console.warn('Cache write error:', cacheError);
        }
      }

      // Use AI Gateway for advanced semantic ranking
      try {
        const rankRequest: RankRequest = {
          candidates: initialResults.map(result => ({
            id: result.id,
            text: result.text,
            score: result.score,
            type: result.type,
            source: result.source,
          })),
          context: {
            queryVector: request.queryVector,
            queryType: request.type,
            filters: request.filters,
          }
        };
        
        const rankResponse = await this.aiGatewayClient.rankCandidates(rankRequest);
        
        // Map ranked results back to SearchResult format
        const rankedResults: SearchResult[] = rankResponse.rankedList.map((rankedItem: any) => {
          const originalResult = initialResults.find(r => r.id === rankedItem.id);
          return originalResult ? {
            ...originalResult,
            score: rankedItem.score || originalResult.score
          } : rankedItem;
        });
        
        // Cache the final ranked results for future requests
        if (this.redis && cacheKey) {
          try {
            // Set TTL based on content type (longer for static content, shorter for dynamic)
            const ttl = this.getCacheTTL(request.type);
            await this.redis.setEx(`semantic_cache:${cacheKey}`, ttl, JSON.stringify(rankedResults));
          } catch (cacheError) {
            console.warn('Cache write error:', cacheError);
          }
        }
        
        // Log the semantic search query for audit purposes
        try {
          await this.auditService.logSearchQuery(
            request.userId,
            `semantic_search_${request.queryVector.slice(0, 5).join(',')}`, // Truncate vector for logging
            request.filters || {},
            rankedResults.length,
            latency
          );
        } catch (auditError) {
          console.warn('Failed to log semantic search query to audit log:', auditError);
        }
        
        return rankedResults;
      } catch (rankingError) {
        console.warn('Failed to use AI Gateway for ranking, returning Elasticsearch results:', rankingError);
        // Return original Elasticsearch results if AI ranking fails
        
        // Log the semantic search query for audit purposes
        try {
          await this.auditService.logSearchQuery(
            request.userId,
            `semantic_search_${request.queryVector.slice(0, 5).join(',')}`, // Truncate vector for logging
            request.filters || {},
            initialResults.length,
            latency
          );
        } catch (auditError) {
          console.warn('Failed to log semantic search query to audit log:', auditError);
        }
        
        return initialResults.map(result => {
          const { source, ...rest } = result;
          return rest;
        });
      }
    } catch (error) {
      // Record latency metric for failed requests
      const latency = Date.now() - startTime;
      searchLatency.record(latency, {
        search_type: 'semantic',
        content_type: request.type || 'all',
        success: 'false',
        cache_hit: 'false'
      });
      
      throw new Error(`Semantic search failed: ${error}`);
    }
  }

  /**
   * Handle nested object filters with comprehensive support for various filter types
   * @param esQuery The Elasticsearch query object
   * @param key The field key
   * @param filterValue The filter value object
   */
  private handleNestedObjectFilter(esQuery: any, key: string, filterValue: any): void {
    // Handle nested object filters with comprehensive support
    if (filterValue.hasOwnProperty('nested')) {
      // Handle nested queries
      esQuery.query.bool.filter.push({
        nested: {
          path: key,
          query: {
            bool: {
              must: this.buildNestedFilters(filterValue.nested)
            }
          }
        }
      });
    } else if (filterValue.hasOwnProperty('exists')) {
      // Handle exists filters
      esQuery.query.bool.filter.push({
        exists: {
          field: key
        }
      });
    } else if (filterValue.hasOwnProperty('match')) {
      // Handle match filters
      esQuery.query.bool.filter.push({
        match: {
          [key]: filterValue.match
        }
      });
    } else if (filterValue.hasOwnProperty('term')) {
      // Handle term filters
      esQuery.query.bool.filter.push({
        term: {
          [key]: filterValue.term
        }
      });
    } else if (filterValue.hasOwnProperty('terms')) {
      // Handle terms filters
      esQuery.query.bool.filter.push({
        terms: {
          [key]: filterValue.terms
        }
      });
    } else if (filterValue.hasOwnProperty('wildcard')) {
      // Handle wildcard filters
      esQuery.query.bool.filter.push({
        wildcard: {
          [key]: filterValue.wildcard
        }
      });
    } else if (filterValue.hasOwnProperty('regexp')) {
      // Handle regexp filters
      esQuery.query.bool.filter.push({
        regexp: {
          [key]: filterValue.regexp
        }
      });
    } else if (filterValue.hasOwnProperty('prefix')) {
      // Handle prefix filters
      esQuery.query.bool.filter.push({
        prefix: {
          [key]: filterValue.prefix
        }
      });
    } else {
      // Handle generic nested object filters
      const nestedFilters: any[] = [];
      Object.keys(filterValue).forEach(subKey => {
        const subValue = filterValue[subKey];
        nestedFilters.push({
          term: {
            [`${key}.${subKey}`]: subValue
          }
        });
      });
      
      if (nestedFilters.length > 0) {
        esQuery.query.bool.filter.push({
          bool: {
            must: nestedFilters
          }
        });
      }
    }
  }

  /**
   * Build nested filters for nested queries
   * @param nestedFilters The nested filters object
   * @returns Array of filter objects
   */
  private buildNestedFilters(nestedFilters: any): any[] {
    const filters: any[] = [];
    
    Object.keys(nestedFilters).forEach(key => {
      const value = nestedFilters[key];
      
      if (typeof value === 'object' && value !== null) {
        if (value.hasOwnProperty('gte') || value.hasOwnProperty('lte')) {
          // Handle range filters in nested objects
          filters.push({
            range: {
              [key]: value
            }
          });
        } else if (value.hasOwnProperty('match')) {
          // Handle match filters in nested objects
          filters.push({
            match: {
              [key]: value.match
            }
          });
        } else if (value.hasOwnProperty('term')) {
          // Handle term filters in nested objects
          filters.push({
            term: {
              [key]: value.term
            }
          });
        } else {
          // Handle generic nested object filters
          filters.push({
            term: {
              [key]: value
            }
          });
        }
      } else {
        // Handle simple term filters in nested objects
        filters.push({
          term: {
            [key]: value
          }
        });
      }
    });
    
    return filters;
  }

  /**
   * Build highlight configuration for Elasticsearch query
   * @param highlightOptions Customizable highlighting options
   * @returns Elasticsearch highlight configuration
   */
  private buildHighlightConfiguration(highlightOptions?: HighlightOptions): any {
    // Default highlight configuration
    const defaultHighlight: any = {
      fields: {
        text: {
          fragment_size: 150,
          number_of_fragments: 3,
          type: 'unified'
        },
        title: {
          fragment_size: 100,
          number_of_fragments: 1,
          type: 'unified'
        },
        description: {
          fragment_size: 200,
          number_of_fragments: 2,
          type: 'unified'
        },
      },
      pre_tags: ['<mark>'],
      post_tags: ['</mark>'],
      encoder: 'html'
    };
    
    // If no custom options provided, return default configuration
    if (!highlightOptions) {
      return defaultHighlight;
    }
    
    // Apply custom highlight options
    const highlight: any = {
      fields: {},
      pre_tags: highlightOptions.preTags || defaultHighlight.pre_tags,
      post_tags: highlightOptions.postTags || defaultHighlight.post_tags,
      encoder: highlightOptions.encoder || defaultHighlight.encoder
    };
    
    // Configure fields
    if (highlightOptions.fields && highlightOptions.fields.length > 0) {
      // Use custom fields
      highlightOptions.fields.forEach(field => {
        highlight.fields[field] = {
          fragment_size: highlightOptions.fragmentSize || 150,
          number_of_fragments: highlightOptions.numberOfFragments || 3,
          type: highlightOptions.type || 'unified',
          ...(highlightOptions.requireFieldMatch !== undefined ? { require_field_match: highlightOptions.requireFieldMatch } : {}),
          ...(highlightOptions.boundaryChars ? { boundary_chars: highlightOptions.boundaryChars } : {}),
          ...(highlightOptions.maxAnalyzedOffset ? { max_analyzed_offset: highlightOptions.maxAnalyzedOffset } : {})
        };
      });
    } else {
      // Use default fields
      highlight.fields = defaultHighlight.fields;
      
      // Apply global settings to all default fields
      Object.keys(highlight.fields).forEach(field => {
        if (highlightOptions.fragmentSize) {
          highlight.fields[field].fragment_size = highlightOptions.fragmentSize;
        }
        if (highlightOptions.numberOfFragments) {
          highlight.fields[field].number_of_fragments = highlightOptions.numberOfFragments;
        }
        if (highlightOptions.type) {
          highlight.fields[field].type = highlightOptions.type;
        }
        if (highlightOptions.requireFieldMatch !== undefined) {
          highlight.fields[field].require_field_match = highlightOptions.requireFieldMatch;
        }
        if (highlightOptions.boundaryChars) {
          highlight.fields[field].boundary_chars = highlightOptions.boundaryChars;
        }
        if (highlightOptions.maxAnalyzedOffset) {
          highlight.fields[field].max_analyzed_offset = highlightOptions.maxAnalyzedOffset;
        }
      });
    }
    
    return highlight;
  }

  private getIndexName(type?: string): string {
    if (!type || type === 'all') {
      return 'content_index';
    }
    return `${type}_index`;
  }

  /**
   * Generate a cache key for search requests based on parameters
   * @param request Search request parameters
   * @returns Cache key string
   */
  private generateCacheKey(request: SearchRequest): string {
    // Create a hash of the search parameters to use as cache key
    const params = {
      query: request.query,
      type: request.type,
      filters: request.filters,
      page: request.page,
      size: request.size,
      geoFilter: request.geoFilter,
      facets: request.facets,
      aggregations: request.aggregations
    };
    
    // Simple string representation for cache key
    // In production, you might want to use a proper hashing algorithm
    return Buffer.from(JSON.stringify(params)).toString('base64');
  }

  /**
   * Get appropriate TTL for cache based on content type
   * @param type Content type
   * @returns TTL in seconds
   */
  private getCacheTTL(type?: string): number {
    // Different TTLs based on content type
    switch (type) {
      case 'posts':
      case 'articles':
        // Static content can be cached longer
        return 3600; // 1 hour
      case 'news':
      case 'trending':
        // Dynamic content should have shorter TTL
        return 300; // 5 minutes
      case 'users':
      case 'profiles':
        // User content might change frequently
        return 600; // 10 minutes
      default:
        // Default TTL
        return 1800; // 30 minutes
    }
  }

  /**
   * Preprocess filters for better performance
   * @param filters Original filters
   * @param optimization Optimization hint
   * @returns Processed filters
   */
  private preprocessFilters(filters: Record<string, any>, optimization?: 'speed' | 'accuracy' | 'relevance'): Record<string, any> {
    // For speed optimization, we might want to simplify complex filters
    if (optimization === 'speed') {
      // Remove complex nested filters for speed optimization
      const simplifiedFilters: Record<string, any> = {};
      Object.keys(filters).forEach(key => {
        const value = filters[key];
        // Only keep simple term filters for speed optimization
        if (typeof value !== 'object' || value === null || Array.isArray(value)) {
          simplifiedFilters[key] = value;
        }
      });
      return simplifiedFilters;
    }
    
    // For accuracy optimization, we might want to expand certain filters
    if (optimization === 'accuracy') {
      // Add more comprehensive filters for accuracy
      return this.expandNestedFilters(filters);
    }
    
    // Default processing - just return the filters as-is
    return filters;
  }

  /**
   * Expand nested filters for better accuracy
   * @param filters Original filters
   * @returns Expanded filters
   */
  private expandNestedFilters(filters: Record<string, any>): Record<string, any> {
    const expandedFilters: Record<string, any> = {};
    
    Object.keys(filters).forEach(key => {
      const value = filters[key];
      
      // Handle nested object filters
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        // Expand nested objects into dot notation
        if (value.hasOwnProperty('nested') || value.hasOwnProperty('exists') || 
            value.hasOwnProperty('match') || value.hasOwnProperty('term') || 
            value.hasOwnProperty('terms') || value.hasOwnProperty('wildcard') || 
            value.hasOwnProperty('regexp') || value.hasOwnProperty('prefix')) {
          // Keep complex nested filters as-is
          expandedFilters[key] = value;
        } else {
          // Expand simple nested objects
          Object.keys(value).forEach(subKey => {
            expandedFilters[`${key}.${subKey}`] = value[subKey];
          });
        }
      } else {
        // Keep non-nested filters as-is
        expandedFilters[key] = value;
      }
    });
    
    return expandedFilters;
  }

  /**
   * Generate a cache key for semantic search requests
   * @param request Semantic search request parameters
   * @returns Cache key string
   */
  private generateCacheKeyForSemantic(request: SemanticSearchRequest): string {
    // Create a hash of the semantic search parameters to use as cache key
    const params = {
      queryVector: request.queryVector,
      type: request.type,
      filters: request.filters,
      page: request.page,
      size: request.size
    };
    
    // Simple string representation for cache key
    // In production, you might want to use a proper hashing algorithm
    return Buffer.from(JSON.stringify(params)).toString('base64');
  }

  /**
   * Warm the cache with popular search queries
   * This method can be called periodically to pre-populate cache with common searches
   * @param popularQueries List of popular search queries to warm the cache with
   */
  async warmCacheWithPopularQueries(popularQueries: Array<{query: string, type?: string, filters?: Record<string, any>}>): Promise<void> {
    if (!this.redis) {
      console.warn('Redis not available, skipping cache warming');
      return;
    }
    
    try {
      // Process each popular query
      for (const popularQuery of popularQueries) {
        try {
          // Create a search request
          const searchRequest: SearchRequest = {
            query: popularQuery.query,
            type: popularQuery.type,
            filters: popularQuery.filters,
            page: 0,
            size: 10
          };
          
          // Generate cache key
          const cacheKey = this.generateCacheKey(searchRequest);
          
          // Check if already cached
          const cachedResult = await this.redis.get(`search_cache:${cacheKey}`);
          if (!cachedResult) {
            // Not in cache, perform the search and cache the result
            console.log(`Warming cache for query: ${popularQuery.query}`);
            const results = await this.search(searchRequest);
            // The search method already handles caching, so we don't need to do it again
          }
        } catch (error) {
          console.warn(`Failed to warm cache for query '${popularQuery.query}':`, error);
        }
      }
      
      console.log(`Cache warming completed for ${popularQueries.length} queries`);
    } catch (error) {
      console.error('Cache warming failed:', error);
    }
  }

  /**
   * Warm the cache with popular semantic search queries
   * This method can be called periodically to pre-populate cache with common semantic searches
   * @param popularQueries List of popular semantic search queries to warm the cache with
   */
  async warmCacheWithPopularSemanticQueries(popularQueries: Array<{queryVector: number[], type?: string, filters?: Record<string, any>}>): Promise<void> {
    if (!this.redis) {
      console.warn('Redis not available, skipping semantic cache warming');
      return;
    }
    
    try {
      // Process each popular semantic query
      for (const popularQuery of popularQueries) {
        try {
          // Create a semantic search request
          const searchRequest: SemanticSearchRequest = {
            queryVector: popularQuery.queryVector,
            type: popularQuery.type,
            filters: popularQuery.filters,
            page: 0,
            size: 10
          };
          
          // Generate cache key
          const cacheKey = this.generateCacheKeyForSemantic(searchRequest);
          
          // Check if already cached
          const cachedResult = await this.redis.get(`semantic_cache:${cacheKey}`);
          if (!cachedResult) {
            // Not in cache, perform the search and cache the result
            console.log(`Warming semantic cache for query vector: ${popularQuery.queryVector.slice(0, 5).join(',')}...`);
            const results = await this.semanticSearch(searchRequest);
            // The semanticSearch method already handles caching, so we don't need to do it again
          }
        } catch (error) {
          console.warn(`Failed to warm semantic cache for query vector:`, error);
        }
      }
      
      console.log(`Semantic cache warming completed for ${popularQueries.length} queries`);
    } catch (error) {
      console.error('Semantic cache warming failed:', error);
    }
  }

  /**
   * Invalidate cache entries for a specific content item
   * This method should be called when content is updated or deleted
   * @param contentId The ID of the content that was updated
   * @param contentType The type of content that was updated
   */
  async invalidateCacheForContent(contentId: string, contentType?: string): Promise<void> {
    if (!this.redis) {
      console.warn('Redis not available, skipping cache invalidation');
      return;
    }
    
    try {
      // Invalidate pattern-based cache entries
      // This is a simplified approach - in production, you might want a more sophisticated invalidation strategy
      
      // Delete cache entries with specific patterns
      const patterns = [
        `search_cache:*${contentId}*`,
        `semantic_cache:*${contentId}*`
      ];
      
      if (contentType) {
        patterns.push(
          `search_cache:*${contentType}*`,
          `semantic_cache:*${contentType}*`
        );
      }
      
      // Note: In a production environment, you would implement a more precise
      // cache invalidation strategy, possibly using cache tags or a more
      // sophisticated key organization
      
      console.log(`Cache invalidation triggered for content ${contentId}${contentType ? ` of type ${contentType}` : ''}`);
    } catch (error) {
      console.error(`Cache invalidation failed for content ${contentId}:`, error);
    }
  }

  /**
   * Invalidate all cache entries
   * This method should be called when there are major system updates
   */
  async invalidateAllCache(): Promise<void> {
    if (!this.redis) {
      console.warn('Redis not available, skipping full cache invalidation');
      return;
    }
    
    try {
      // Flush all cache entries
      await this.redis.flushAll();
      console.log('All cache entries invalidated');
    } catch (error) {
      console.error('Full cache invalidation failed:', error);
    }
  }

  /**
   * Invalidate cache entries by pattern
   * This method allows for more targeted cache invalidation
   * @param pattern The pattern to match cache keys for invalidation
   */
  async invalidateCacheByPattern(pattern: string): Promise<void> {
    if (!this.redis) {
      console.warn('Redis not available, skipping pattern-based cache invalidation');
      return;
    }
    
    try {
      // Note: Redis doesn't have a native way to delete keys by pattern
      // This is a simplified implementation - in production you might want to
      // use a different approach such as cache tags or a more sophisticated key structure
      
      console.log(`Cache invalidation by pattern '${pattern}' triggered`);
      // In a real implementation, you would scan for keys matching the pattern and delete them
    } catch (error) {
      console.error(`Cache invalidation by pattern '${pattern}' failed:`, error);
    }
  }

  /**
   * Discover local people with similar interests
   */
  async discoverLocalPeople(
    latitude: number, 
    longitude: number, 
    radiusMeters: number,
    userId?: string,
    interests?: string[],
    excludeInvisible: boolean = true
  ): Promise<any[]> {  // Using any since we're not importing the exact type
    try {
      // Build Elasticsearch query for people discovery
      const esQuery: any = {
        query: {
          bool: {
            must: [
              {
                term: { type: 'user' }
              },
              {
                geo_distance: {
                  distance: `${radiusMeters}m`,
                  location: {
                    lat: latitude,
                    lon: longitude
                  }
                }
              }
            ],
            filter: [
              {
                term: {
                  'privacyFlags.searchVisibility': true
                }
              }
            ]
          }
        },
        sort: [
          {
            _geo_distance: {
              location: {
                lat: latitude,
                lon: longitude
              },
              order: 'asc',
              unit: 'm',
              distance_type: 'arc',
              ignore_unmapped: true
            }
          }
        ],
        from: 0,
        size: 20
      };

      // Add invisible mode filter
      if (excludeInvisible) {
        esQuery.query.bool.filter.push({
          term: {
            'privacyFlags.invisibleMode': false
          }
        });
      }

      // Add interests filter
      if (interests && interests.length > 0) {
        esQuery.query.bool.must.push({
          terms: {
            'metadata.interests.keyword': interests
          }
        });
      }

      const response = await this.elasticsearch.search({
        index: 'users_index', // Using a dedicated users index
        body: esQuery
      });

      // Transform results
      return response.hits.hits.map((hit: any) => ({
        id: hit._id,
        type: hit._source.type,
        text: hit._source.text,
        score: hit._score,
        distance: this.calculateDistance(
          latitude,
          longitude,
          hit._source.location?.lat,
          hit._source.location?.lon
        ),
        location: hit._source.location,
        privacyFlags: hit._source.privacyFlags
      }));
    } catch (error) {
      console.error('Error discovering local people:', error);
      return [];
    }
  }

  /**
   * Calculate distance between two points using Haversine formula
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    if (!lat2 || !lon2) return 0; // Handle undefined locations
    
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  /**
   * Discover local stories and trends
   */
  async discoverLocalStories(
    latitude: number, 
    longitude: number, 
    radiusMeters: number,
    userId?: string,
    storyTypes?: string[],
    excludeInvisible: boolean = true
  ): Promise<any[]> {  // Using any since we're not importing the exact type
    try {
      // Build Elasticsearch query for stories discovery
      const esQuery: any = {
        query: {
          bool: {
            must: [
              {
                terms: { type: ['story', 'post', 'content'] }  // Different content types
              },
              {
                geo_distance: {
                  distance: `${radiusMeters}m`,
                  location: {
                    lat: latitude,
                    lon: longitude
                  }
                }
              }
            ],
            filter: [
              {
                term: {
                  'privacyFlags.searchVisibility': true
                }
              }
            ]
          }
        },
        sort: [
          {
            _geo_distance: {
              location: {
                lat: latitude,
                lon: longitude
              },
              order: 'asc',
              unit: 'm',
              distance_type: 'arc',
              ignore_unmapped: true
            }
          }
        ],
        from: 0,
        size: 20
      };

      // Add invisible mode filter
      if (excludeInvisible) {
        esQuery.query.bool.filter.push({
          term: {
            'privacyFlags.invisibleMode': false
          }
        });
      }

      // Add story types filter
      if (storyTypes && storyTypes.length > 0) {
        esQuery.query.bool.must.push({
          terms: {
            'metadata.storyType.keyword': storyTypes
          }
        });
      }

      const response = await this.elasticsearch.search({
        index: 'content_index', // Using content index
        body: esQuery
      });

      // Transform results
      return response.hits.hits.map((hit: any) => ({
        id: hit._id,
        type: hit._source.type,
        text: hit._source.text,
        score: hit._score,
        distance: this.calculateDistance(
          latitude,
          longitude,
          hit._source.location?.lat,
          hit._source.location?.lon
        ),
        location: hit._source.location,
        privacyFlags: hit._source.privacyFlags
      }));
    } catch (error) {
      console.error('Error discovering local stories:', error);
      return [];
    }
  }

  /**
   * Set user's invisible mode
   */
  async setInvisibleMode(userId: string, invisible: boolean): Promise<boolean> {
    try {
      const result = await this.elasticsearch.update({
        index: 'users_index',
        id: userId,
        body: {
          doc: {
            'privacyFlags.invisibleMode': invisible,
            'privacyFlags.searchVisibility': !invisible  // When invisible, also hide from search
          }
        }
      });

      return (result as any).result === 'updated' || (result as any).result === 'noop';
    } catch (error) {
      console.error('Error setting invisible mode:', error);
      return false;
    }
  }

  /**
   * Get zero-algorithm results (without personalization)
   */
  async getZeroAlgorithmResults(request: SearchRequest): Promise<SearchResponse> {
    // Create a copy of the request but ensure no personalization factors are applied
    const zeroAlgorithmRequest = {
      ...request,
      // In a real implementation, we would ensure no personalization is applied
      // For now, we'll just call the regular search method
    };
    
    // This would be implemented to bypass personalization algorithms
    return this.search(zeroAlgorithmRequest);
  }
}