import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SearchRateLimitMiddleware } from '../../src/infrastructure/middleware/RateLimitMiddleware';
import { CentralizedRateLimitService } from '@platform/infrastructure/rate-limiting/CentralizedRateLimitService';
import { FastifyRequest, FastifyReply } from 'fastify';

// Mock external dependencies
jest.mock('@platform/infrastructure/rate-limiting/CentralizedRateLimitService');

describe('RateLimiting', () => {
  let rateLimitMiddleware: SearchRateLimitMiddleware;
  let mockRateLimitService: jest.Mocked<CentralizedRateLimitService>;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Create mock instances
    mockRateLimitService = new CentralizedRateLimitService('') as jest.Mocked<CentralizedRateLimitService>;
    
    // Mock the constructor to return our mock
    (CentralizedRateLimitService as jest.Mock).mockImplementation(() => mockRateLimitService);

    // Create the rate limit middleware
    rateLimitMiddleware = new SearchRateLimitMiddleware();
  });

  it('should apply rate limiting to search operations', async () => {
    // Arrange
    const mockRequest = {
      ip: '127.0.0.1',
      method: 'GET',
      routeOptions: {
        url: '/search'
      },
      user: undefined
    } as unknown as FastifyRequest;

    const mockReply = {
      code: jest.fn().mockReturnThis(),
      send: jest.fn(),
      header: jest.fn().mockReturnThis()
    } as unknown as FastifyReply;

    const done = jest.fn();

    mockRateLimitService.isIdentifierBlocked.mockResolvedValue(false);
    mockRateLimitService.isAllowed.mockResolvedValue(true);
    mockRateLimitService.recordOperation.mockResolvedValue(undefined);
    mockRateLimitService.getRateLimitInfo.mockResolvedValue({
      allowed: true,
      limit: 100,
      remaining: 99,
      resetTime: Date.now() + 3600000
    });

    // Act
    await rateLimitMiddleware.applySearchRateLimit(mockRequest, mockReply, done);

    // Assert
    expect(mockRateLimitService.isIdentifierBlocked).toHaveBeenCalled();
    expect(mockRateLimitService.isAllowed).toHaveBeenCalled();
    expect(mockRateLimitService.recordOperation).toHaveBeenCalled();
    expect(mockRateLimitService.getRateLimitInfo).toHaveBeenCalled();
    expect(done).toHaveBeenCalled();
  });

  it('should block requests when rate limit is exceeded', async () => {
    // Arrange
    const mockRequest = {
      ip: '127.0.0.1',
      method: 'GET',
      routeOptions: {
        url: '/search'
      },
      user: undefined
    } as unknown as FastifyRequest;

    const mockReply = {
      code: jest.fn().mockReturnThis(),
      send: jest.fn(),
      header: jest.fn().mockReturnThis()
    } as unknown as FastifyReply;

    const done = jest.fn();

    mockRateLimitService.isIdentifierBlocked.mockResolvedValue(false);
    mockRateLimitService.isAllowed.mockResolvedValue(false);
    mockRateLimitService.blockIdentifier.mockResolvedValue(undefined);

    // Act
    await rateLimitMiddleware.applySearchRateLimit(mockRequest, mockReply, done);

    // Assert
    expect(mockRateLimitService.isIdentifierBlocked).toHaveBeenCalled();
    expect(mockRateLimitService.isAllowed).toHaveBeenCalled();
    expect(mockRateLimitService.blockIdentifier).toHaveBeenCalled();
    expect(mockReply.code).toHaveBeenCalledWith(429);
    expect(mockReply.send).toHaveBeenCalled();
    expect(done).not.toHaveBeenCalled();
  });

  it('should block requests when client is already blocked', async () => {
    // Arrange
    const mockRequest = {
      ip: '127.0.0.1',
      method: 'GET',
      routeOptions: {
        url: '/search'
      },
      user: undefined
    } as unknown as FastifyRequest;

    const mockReply = {
      code: jest.fn().mockReturnThis(),
      send: jest.fn(),
      header: jest.fn().mockReturnThis()
    } as unknown as FastifyReply;

    const done = jest.fn();

    mockRateLimitService.isIdentifierBlocked.mockResolvedValue(true);

    // Act
    await rateLimitMiddleware.applySearchRateLimit(mockRequest, mockReply, done);

    // Assert
    expect(mockRateLimitService.isIdentifierBlocked).toHaveBeenCalled();
    expect(mockReply.code).toHaveBeenCalledWith(429);
    expect(mockReply.send).toHaveBeenCalled();
    expect(done).not.toHaveBeenCalled();
  });

  it('should identify client by user ID when available', () => {
    // Arrange
    const mockRequest = {
      ip: '127.0.0.1',
      method: 'GET',
      routeOptions: {
        url: '/search'
      },
      user: {
        id: 'user-123'
      }
    } as unknown as FastifyRequest;

    // Act
    const clientId = (rateLimitMiddleware as any).getClientIdentifier(mockRequest);

    // Assert
    expect(clientId).toBe('user-123');
  });

  it('should identify client by IP when user ID is not available', () => {
    // Arrange
    const mockRequest = {
      ip: '127.0.0.1',
      method: 'GET',
      routeOptions: {
        url: '/search'
      },
      user: undefined
    } as unknown as FastifyRequest;

    // Act
    const clientId = (rateLimitMiddleware as any).getClientIdentifier(mockRequest);

    // Assert
    expect(clientId).toBe('127.0.0.1');
  });

  it('should map search routes to appropriate operations', () => {
    // Arrange
    const mockRequest1 = {
      method: 'GET',
      routeOptions: {
        url: '/search'
      }
    } as unknown as FastifyRequest;

    const mockRequest2 = {
      method: 'POST',
      routeOptions: {
        url: '/search/semantic'
      }
    } as unknown as FastifyRequest;

    const mockRequest3 = {
      method: 'GET',
      routeOptions: {
        url: '/search/autocomplete'
      }
    } as unknown as FastifyRequest;

    const mockRequest4 = {
      method: 'POST',
      routeOptions: {
        url: '/discovery/trending'
      }
    } as unknown as FastifyRequest;

    // Act
    const operation1 = (rateLimitMiddleware as any).getSearchOperationFromRoute(mockRequest1);
    const operation2 = (rateLimitMiddleware as any).getSearchOperationFromRoute(mockRequest2);
    const operation3 = (rateLimitMiddleware as any).getSearchOperationFromRoute(mockRequest3);
    const operation4 = (rateLimitMiddleware as any).getSearchOperationFromRoute(mockRequest4);

    // Assert
    expect(operation1).toBe('search:general');
    expect(operation2).toBe('search:semantic');
    expect(operation3).toBe('search:autocomplete');
    expect(operation4).toBe('discovery:trending');
  });

  it('should handle rate limiting errors gracefully', async () => {
    // Arrange
    const mockRequest = {
      ip: '127.0.0.1',
      method: 'GET',
      routeOptions: {
        url: '/search'
      },
      user: undefined
    } as unknown as FastifyRequest;

    const mockReply = {
      code: jest.fn().mockReturnThis(),
      send: jest.fn(),
      header: jest.fn().mockReturnThis()
    } as unknown as FastifyReply;

    const done = jest.fn();

    mockRateLimitService.isIdentifierBlocked.mockRejectedValue(new Error('Redis connection failed'));

    // Act
    await rateLimitMiddleware.applySearchRateLimit(mockRequest, mockReply, done);

    // Assert
    expect(done).toHaveBeenCalled();
  });
});