import { describe, it, expect, beforeEach, afterEach, jest } from "@jest/globals";
import { AiRequestRepositoryImpl } from "../../src/infrastructure/repositories/AiRequestRepositoryImpl";
import { AiRequestEntity } from "../../src/domain/models/AiRequest";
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
  setEx: jest.fn(),
  del: jest.fn(),
  exists: jest.fn(),
  incrBy: jest.fn(),
  decrBy: jest.fn(),
  quit: jest.fn(),
  on: jest.fn(),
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

describe("AiRequestRepositoryImpl", () => {
  let repository: AiRequestRepositoryImpl;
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
    mockRedisClient.on.mockImplementation(() => {});
    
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
    
    // Create a mock pool instance
    const Pool = require("pg").Pool;
    mockPool = new Pool();
    
    // Create repository instance with mocked dependencies
    repository = new AiRequestRepositoryImpl(mockPool, cacheServiceInstance);
  });

  afterEach(() => {
    // Clean up any resources
  });

  describe("save", () => {
    it("should save an AI request", async () => {
      const aiRequest = new AiRequestEntity(
        "req-123",
        "user-456",
        "chat-service",
        "model-789",
        "real-time",
        "hash-abc",
        "pending",
        new Date(),
        new Date()
      );

      mockPool.query.mockResolvedValue({ rowCount: 1 });

      await repository.save(aiRequest);

      expect(mockPool.query).toHaveBeenCalled();
      expect(mockPool.query.mock.calls[0][0]).toContain("INSERT INTO ai_requests");
      expect(mockPool.query.mock.calls[0][1]).toEqual([
        aiRequest.id,
        aiRequest.userId,
        aiRequest.service,
        aiRequest.modelId,
        aiRequest.latencyClass,
        aiRequest.inputHash,
        aiRequest.status,
        aiRequest.createdAt,
        aiRequest.updatedAt,
      ]);
    }, 10000);
  });

  describe("findById", () => {
    it("should find an AI request by ID", async () => {
      const aiRequest = new AiRequestEntity(
        "req-123",
        "user-456",
        "chat-service",
        "model-789",
        "real-time",
        "hash-abc",
        "pending",
        new Date(),
        new Date()
      );

      const mockRow = {
        id: aiRequest.id,
        user_id: aiRequest.userId,
        service: aiRequest.service,
        model_id: aiRequest.modelId,
        latency_class: aiRequest.latencyClass,
        input_hash: aiRequest.inputHash,
        status: aiRequest.status,
        created_at: aiRequest.createdAt,
        updated_at: aiRequest.updatedAt,
      };

      const mockResult: Partial<QueryResult> = {
        rows: [mockRow],
        rowCount: 1,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findById("req-123");

      expect(result).not.toBeNull();
      expect(result!.id).toBe(aiRequest.id);
      expect(result!.userId).toBe(aiRequest.userId);
      expect(result!.service).toBe(aiRequest.service);
      expect(result!.modelId).toBe(aiRequest.modelId);
      expect(result!.latencyClass).toBe(aiRequest.latencyClass);
      expect(result!.inputHash).toBe(aiRequest.inputHash);
      expect(result!.status).toBe(aiRequest.status);
    }, 10000);

    it("should return null when AI request is not found", async () => {
      const mockResult: Partial<QueryResult> = {
        rows: [],
        rowCount: 0,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findById("non-existent-id");

      expect(result).toBeNull();
    }, 10000);
  });

  describe("findByInputHash", () => {
    it("should find an AI request by input hash", async () => {
      const aiRequest = new AiRequestEntity(
        "req-123",
        "user-456",
        "chat-service",
        "model-789",
        "real-time",
        "hash-abc",
        "pending",
        new Date(),
        new Date()
      );

      const mockRow = {
        id: aiRequest.id,
        user_id: aiRequest.userId,
        service: aiRequest.service,
        model_id: aiRequest.modelId,
        latency_class: aiRequest.latencyClass,
        input_hash: aiRequest.inputHash,
        status: aiRequest.status,
        created_at: aiRequest.createdAt,
        updated_at: aiRequest.updatedAt,
      };

      const mockResult: Partial<QueryResult> = {
        rows: [mockRow],
        rowCount: 1,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findByInputHash("hash-abc");

      expect(result).not.toBeNull();
      expect(result!.inputHash).toBe(aiRequest.inputHash);
    }, 10000);

    it("should return null when AI request is not found by input hash", async () => {
      const mockResult: Partial<QueryResult> = {
        rows: [],
        rowCount: 0,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findByInputHash("non-existent-hash");

      expect(result).toBeNull();
    }, 10000);
  });

  describe("findByServiceAndModel", () => {
    it("should find AI requests by service and model", async () => {
      const aiRequest1 = new AiRequestEntity(
        "req-123",
        "user-456",
        "chat-service",
        "model-789",
        "real-time",
        "hash-abc",
        "pending",
        new Date(),
        new Date()
      );

      const aiRequest2 = new AiRequestEntity(
        "req-456",
        "user-789",
        "chat-service",
        "model-789",
        "real-time",
        "hash-def",
        "completed",
        new Date(),
        new Date()
      );

      const mockRows = [
        {
          id: aiRequest1.id,
          user_id: aiRequest1.userId,
          service: aiRequest1.service,
          model_id: aiRequest1.modelId,
          latency_class: aiRequest1.latencyClass,
          input_hash: aiRequest1.inputHash,
          status: aiRequest1.status,
          created_at: aiRequest1.createdAt,
          updated_at: aiRequest1.updatedAt,
        },
        {
          id: aiRequest2.id,
          user_id: aiRequest2.userId,
          service: aiRequest2.service,
          model_id: aiRequest2.modelId,
          latency_class: aiRequest2.latencyClass,
          input_hash: aiRequest2.inputHash,
          status: aiRequest2.status,
          created_at: aiRequest2.createdAt,
          updated_at: aiRequest2.updatedAt,
        }
      ];

      const mockResult: Partial<QueryResult> = {
        rows: mockRows,
        rowCount: 2,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findByServiceAndModel("chat-service", "model-789");

      expect(result).toHaveLength(2);
      expect(result[0].service).toBe("chat-service");
      expect(result[0].modelId).toBe("model-789");
      expect(result[1].service).toBe("chat-service");
      expect(result[1].modelId).toBe("model-789");
    }, 10000);
  });

  describe("deleteById", () => {
    it("should delete an AI request by ID", async () => {
      mockPool.query.mockResolvedValue({ rowCount: 1 });

      await repository.deleteById("req-123");

      expect(mockPool.query).toHaveBeenCalledWith(
        "DELETE FROM ai_requests WHERE id = $1",
        ["req-123"]
      );
    }, 10000);
  });

  describe("findByUserId", () => {
    it("should find AI requests by user ID", async () => {
      const aiRequest1 = new AiRequestEntity(
        "req-123",
        "user-456",
        "chat-service",
        "model-789",
        "real-time",
        "hash-abc",
        "pending",
        new Date(),
        new Date()
      );

      const aiRequest2 = new AiRequestEntity(
        "req-456",
        "user-456",
        "moderation-service",
        "model-123",
        "real-time",
        "hash-def",
        "completed",
        new Date(),
        new Date()
      );

      const mockRows = [
        {
          id: aiRequest1.id,
          user_id: aiRequest1.userId,
          service: aiRequest1.service,
          model_id: aiRequest1.modelId,
          latency_class: aiRequest1.latencyClass,
          input_hash: aiRequest1.inputHash,
          status: aiRequest1.status,
          created_at: aiRequest1.createdAt,
          updated_at: aiRequest1.updatedAt,
        },
        {
          id: aiRequest2.id,
          user_id: aiRequest2.userId,
          service: aiRequest2.service,
          model_id: aiRequest2.modelId,
          latency_class: aiRequest2.latencyClass,
          input_hash: aiRequest2.inputHash,
          status: aiRequest2.status,
          created_at: aiRequest2.createdAt,
          updated_at: aiRequest2.updatedAt,
        }
      ];

      const mockResult: Partial<QueryResult> = {
        rows: mockRows,
        rowCount: 2,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findByUserId("user-456");

      expect(result).toHaveLength(2);
      expect(result[0].userId).toBe("user-456");
      expect(result[1].userId).toBe("user-456");
    }, 10000);
  });

  describe("findAllByStatus", () => {
    it("should find all AI requests by status", async () => {
      const aiRequest1 = new AiRequestEntity(
        "req-123",
        "user-456",
        "chat-service",
        "model-789",
        "real-time",
        "hash-abc",
        "pending",
        new Date(),
        new Date()
      );

      const aiRequest2 = new AiRequestEntity(
        "req-456",
        "user-789",
        "moderation-service",
        "model-123",
        "real-time",
        "hash-def",
        "pending",
        new Date(),
        new Date()
      );

      const mockRows = [
        {
          id: aiRequest1.id,
          user_id: aiRequest1.userId,
          service: aiRequest1.service,
          model_id: aiRequest1.modelId,
          latency_class: aiRequest1.latencyClass,
          input_hash: aiRequest1.inputHash,
          status: aiRequest1.status,
          created_at: aiRequest1.createdAt,
          updated_at: aiRequest1.updatedAt,
        },
        {
          id: aiRequest2.id,
          user_id: aiRequest2.userId,
          service: aiRequest2.service,
          model_id: aiRequest2.modelId,
          latency_class: aiRequest2.latencyClass,
          input_hash: aiRequest2.inputHash,
          status: aiRequest2.status,
          created_at: aiRequest2.createdAt,
          updated_at: aiRequest2.updatedAt,
        }
      ];

      const mockResult: Partial<QueryResult> = {
        rows: mockRows,
        rowCount: 2,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findAllByStatus("pending");

      expect(result).toHaveLength(2);
      expect(result[0].status).toBe("pending");
      expect(result[1].status).toBe("pending");
    }, 10000);
  });

  describe("close", () => {
    it("should close the database connection pool", async () => {
      await repository.close();

      // Since we're using dependency injection, the close method doesn't actually close the pool
      // It's managed centrally, so we don't expect the end method to be called
      expect(mockPool.end).not.toHaveBeenCalled();
    }, 10000);
  });
});