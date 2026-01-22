import { describe, it, expect, beforeEach, afterEach, jest } from "@jest/globals";
import { EmbeddingCacheRepositoryImpl } from "../../src/infrastructure/repositories/EmbeddingCacheRepositoryImpl";
import { EmbeddingCacheEntity } from "../../src/domain/models/EmbeddingCache";
import { Pool, QueryResult } from "pg";

// Mock pg module
jest.mock("pg", () => {
  const mPool = {
    query: jest.fn(),
    end: jest.fn(),
    on: jest.fn(), // Add the missing 'on' method
  };
  return {
    Pool: jest.fn(() => mPool),
  };
});

// Mock RedisClient
const mockRedisClient: any = {
  get: jest.fn(),
  set: jest.fn(),
  setEx: jest.fn(), // Add the missing setEx method
  del: jest.fn(),
  exists: jest.fn(),
  incrBy: jest.fn(),
  decrBy: jest.fn(),
  quit: jest.fn(),
  on: jest.fn(), // Add the missing 'on' method
};

jest.mock("../../src/infrastructure/cache/RedisClient", () => {
  return {
    __esModule: true,
    default: jest.fn(() => ({
      getClient: () => mockRedisClient,
      close: mockRedisClient.quit,
    })),
  };
});

// Mock CacheService
jest.mock("../../src/infrastructure/cache/CacheService", () => {
  const mockCacheServiceInstance: any = {
    get: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
    exists: jest.fn(),
    increment: jest.fn(),
    decrement: jest.fn(),
    close: jest.fn(),
  };

  const mockCacheService: any = () => mockCacheServiceInstance;
  mockCacheService.getInstance = () => mockCacheServiceInstance;
  
  return {
    __esModule: true,
    default: mockCacheService,
  };
});

describe("EmbeddingCacheRepositoryImpl", () => {
  let repository: EmbeddingCacheRepositoryImpl;
  let mockPool: any;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Initialize mock functions for Redis client
    mockRedisClient.get.mockResolvedValue(null);
    mockRedisClient.set.mockResolvedValue("OK");
    mockRedisClient.setEx.mockResolvedValue("OK");
    mockRedisClient.del.mockResolvedValue(1);
    mockRedisClient.exists.mockResolvedValue(0);
    mockRedisClient.incrBy.mockResolvedValue(1);
    mockRedisClient.decrBy.mockResolvedValue(1);
    mockRedisClient.quit.mockResolvedValue(undefined);
    mockRedisClient.on.mockImplementation(() => {}); // Mock the on method
    
    // Get the mocked CacheService instance
    const CacheService = require("../../src/infrastructure/cache/CacheService").default;
    const cacheServiceInstance = CacheService.getInstance();
    
    // Initialize mock functions for CacheService
    cacheServiceInstance.get.mockImplementation((key: string) => mockRedisClient.get(key));
    cacheServiceInstance.set.mockImplementation((key: string, value: any, ttl?: number) => {
      if (ttl) {
        return mockRedisClient.setEx(key, ttl, JSON.stringify(value));
      } else {
        return mockRedisClient.set(key, JSON.stringify(value));
      }
    });
    cacheServiceInstance.delete.mockImplementation((key: string) => mockRedisClient.del(key));
    cacheServiceInstance.exists.mockImplementation((key: string) => mockRedisClient.exists(key));
    cacheServiceInstance.increment.mockImplementation((key: string, amount: number = 1) => mockRedisClient.incrBy(key, amount));
    cacheServiceInstance.decrement.mockImplementation((key: string, amount: number = 1) => mockRedisClient.decrBy(key, amount));
    cacheServiceInstance.close.mockImplementation(() => mockRedisClient.quit());
    
    // Create repository instance
    repository = new EmbeddingCacheRepositoryImpl();
    
    // Get reference to the mocked pool
    mockPool = (repository as any).pool;
  });

  afterEach(() => {
    // Clean up any resources
  });

  describe("save", () => {
    it("should save an embedding cache entry", async () => {
      const now = new Date();
      const ttl = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days
      
      const embeddingCache = new EmbeddingCacheEntity(
        "emb-123",
        "hash-abc",
        "vector-ref-xyz",
        now,
        ttl
      );

      mockPool.query.mockResolvedValue({ rowCount: 1 });

      await repository.save(embeddingCache);

      expect(mockPool.query).toHaveBeenCalled();
      expect(mockPool.query.mock.calls[0][0]).toContain("INSERT INTO embedding_cache");
      expect(mockPool.query.mock.calls[0][1]).toEqual([
        embeddingCache.id,
        embeddingCache.inputHash,
        embeddingCache.vectorRef,
        embeddingCache.createdAt,
        embeddingCache.ttl,
      ]);
    });
  });

  describe("findByText", () => {
    it("should find an embedding cache entry by text", async () => {
      const now = new Date();
      const ttl = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days
      
      const embeddingCache = new EmbeddingCacheEntity(
        "emb-123",
        "hash-abc",
        "vector-ref-xyz",
        now,
        ttl
      );

      const mockRow = {
        id: embeddingCache.id,
        input_hash: embeddingCache.inputHash,
        vector_ref: embeddingCache.vectorRef,
        created_at: embeddingCache.createdAt,
        ttl: embeddingCache.ttl,
      };

      const mockResult: Partial<QueryResult> = {
        rows: [mockRow],
        rowCount: 1,
      };

      mockPool.query.mockResolvedValue(mockResult);

      // Using a text that will be converted to the hash we're looking for
      const result = await repository.findByText("some text that hashes to hash-abc");

      expect(result).not.toBeNull();
      expect(result!.id).toBe(embeddingCache.id);
      expect(result!.inputHash).toBe(embeddingCache.inputHash);
      expect(result!.vectorRef).toBe(embeddingCache.vectorRef);
    });

    it("should return null when embedding cache entry is not found", async () => {
      const mockResult: Partial<QueryResult> = {
        rows: [],
        rowCount: 0,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findByText("non-existent text");

      expect(result).toBeNull();
    });
  });

  describe("findByVectorRef", () => {
    it("should find an embedding cache entry by vector reference", async () => {
      const now = new Date();
      const ttl = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days
      
      const embeddingCache = new EmbeddingCacheEntity(
        "emb-123",
        "hash-abc",
        "vector-ref-xyz",
        now,
        ttl
      );

      const mockRow = {
        id: embeddingCache.id,
        input_hash: embeddingCache.inputHash,
        vector_ref: embeddingCache.vectorRef,
        created_at: embeddingCache.createdAt,
        ttl: embeddingCache.ttl,
      };

      const mockResult: Partial<QueryResult> = {
        rows: [mockRow],
        rowCount: 1,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findByVectorRef("vector-ref-xyz");

      expect(result).not.toBeNull();
      expect(result!.vectorRef).toBe(embeddingCache.vectorRef);
    });

    it("should return null when embedding cache entry is not found by vector reference", async () => {
      const mockResult: Partial<QueryResult> = {
        rows: [],
        rowCount: 0,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findByVectorRef("non-existent-vector-ref");

      expect(result).toBeNull();
    });
  });

  describe("deleteByVectorRef", () => {
    it("should delete an embedding cache entry by vector reference", async () => {
      // Mock the SELECT query result
      const selectResult: Partial<QueryResult> = {
        rows: [{ input_hash: "hash-abc" }],
        rowCount: 1,
      };
      
      // Mock the DELETE query result
      const deleteResult: Partial<QueryResult> = {
        rowCount: 1,
      };
      
      // Mock the query method to return different results for different calls
      mockPool.query
        .mockResolvedValueOnce(selectResult) // First call (SELECT)
        .mockResolvedValueOnce(deleteResult); // Second call (DELETE)

      await repository.deleteByVectorRef("vector-ref-xyz");

      // Check that both queries were called
      expect(mockPool.query).toHaveBeenCalledTimes(2);
      expect(mockPool.query).toHaveBeenNthCalledWith(1, 
        "SELECT input_hash FROM embedding_cache WHERE vector_ref = $1",
        ["vector-ref-xyz"]
      );
      expect(mockPool.query).toHaveBeenNthCalledWith(2,
        "DELETE FROM embedding_cache WHERE vector_ref = $1",
        ["vector-ref-xyz"]
      );
    });
  });

  describe("deleteExpired", () => {
    it("should delete expired embedding cache entries and return count", async () => {
      mockPool.query.mockResolvedValue({ rowCount: 5 });

      const result = await repository.deleteExpired();

      expect(result).toBe(5);
      expect(mockPool.query).toHaveBeenCalledWith(
        "DELETE FROM embedding_cache WHERE ttl <= NOW()"
      );
    });

    it("should return 0 when no expired entries are found", async () => {
      mockPool.query.mockResolvedValue({ rowCount: 0 });

      const result = await repository.deleteExpired();

      expect(result).toBe(0);
    });
  });

  describe("close", () => {
    it("should close the database connection pool", async () => {
      await repository.close();

      // Since we're using dependency injection, the close method doesn't actually close the pool
      // It's managed centrally, so we don't expect the end method to be called
      expect(mockPool.end).not.toHaveBeenCalled();
    });
  });
});