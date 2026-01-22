import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SearchService } from '../../src/application/services/SearchService';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('@infrastructure/clients/AiGatewayClient');
jest.mock('@infrastructure/vectordb/VectorDbClient');
jest.mock('@application/services/VectorSimilarityService');
jest.mock('@infrastructure/audit/AuditService');
jest.mock('@application/experiments/RelevanceExperimentService');
jest.mock('redis');

describe('SearchService', () => {
  let searchService: SearchService;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Create service instance
    searchService = new SearchService();
  });

  it('should create search service instance', () => {
    // Assert
    expect(searchService).toBeDefined();
  });

  it('should have search method', () => {
    // Assert
    expect(typeof searchService.search).toBe('function');
  });

  it('should have semanticSearch method', () => {
    // Assert
    expect(typeof searchService.semanticSearch).toBe('function');
  });
});
