import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SearchController } from '../../src/presentation/controllers/SearchController';
import { SearchService } from '../../src/application/services/SearchService';

// Mock Fastify request and reply objects
const mockRequest = {
  query: {},
  body: {}
} as any;

const mockReply = {
  send: jest.fn(),
  status: jest.fn().mockReturnThis()
} as any;

// Mock the service
jest.mock('../../src/application/services/SearchService');

describe('SearchController', () => {
  let searchController: SearchController;
  let mockService: jest.Mocked<SearchService>;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Create controller (it creates its own service instance)
    searchController = new SearchController();
    
    // Get the service instance from the controller
    mockService = (searchController as any).searchService;
    
    // Clear mock calls
    mockReply.send.mockClear();
    mockReply.status.mockClear();
  });

  it('should register routes successfully', async () => {
    // Arrange
    const mockServer = {
      get: jest.fn(),
      post: jest.fn(),
      addHook: jest.fn()
    } as any;
    
    // Act
    await searchController.registerRoutes(mockServer);
    
    // Assert
    expect(mockServer.get).toHaveBeenCalledWith('/search', expect.any(Function));
    expect(mockServer.post).toHaveBeenCalledWith('/search/semantic', expect.any(Function));
    expect(mockServer.post).toHaveBeenCalledWith('/search/bulk-index', expect.any(Function));
  });

  it('should handle search request with query parameter', async () => {
    // Arrange
    const mockServer = {
      get: jest.fn((path: string, handler: Function) => {
        if (path === '/search') {
          mockRequest.query = {
            q: 'technology',
            type: 'posts',
            size: '10'
          };
          return handler(mockRequest, mockReply);
        }
      }),
      post: jest.fn(),
      addHook: jest.fn()
    } as any;
    
    const mockResults = {
      results: [
        {
          id: '1',
          canonicalId: 'post-1',
          type: 'posts',
          text: 'Test post about technology',
          score: 1.0,
          highlights: {}
        }
      ],
      total: 1
    };
    
    mockService.search.mockResolvedValue(mockResults);
    
    // Act
    await searchController.registerRoutes(mockServer);
    
    // Assert
    expect(mockService.search).toHaveBeenCalledWith({
      query: 'technology',
      type: 'posts',
      size: 10
    });
    expect(mockReply.send).toHaveBeenCalledWith(mockResults);
  });

  it('should handle missing query parameter', async () => {
    // Arrange
    const mockServer = {
      get: jest.fn((path: string, handler: Function) => {
        if (path === '/search') {
          mockRequest.query = {
            type: 'posts'
          };
          return handler(mockRequest, mockReply);
        }
      }),
      post: jest.fn(),
      addHook: jest.fn()
    } as any;
    
    // Act
    await searchController.registerRoutes(mockServer);
    
    // Assert
    expect(mockReply.status).toHaveBeenCalledWith(400);
    expect(mockReply.send).toHaveBeenCalledWith({ error: 'Query parameter "q" is required' });
  });
});