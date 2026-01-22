import { describe, it, expect, beforeEach, afterEach, jest } from "@jest/globals";
import { ModelCostRepositoryImpl } from "../../src/infrastructure/repositories/ModelCostRepositoryImpl";
import { ModelCostEntity } from "../../src/domain/models/ModelCost";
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

describe("ModelCostRepositoryImpl", () => {
  let repository: ModelCostRepositoryImpl;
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
    repository = new ModelCostRepositoryImpl(mockPool, cacheServiceInstance);
  });

  afterEach(() => {
    // Clean up any resources
  });

  describe("save", () => {
    it("should save a model cost entry", async () => {
      const now = new Date();
      const modelCost = new ModelCostEntity(
        "cost-123",
        "model-456",
        10,
        5.50,
        "2023-10",
        now,
        now
      );

      mockPool.query.mockResolvedValue({ rowCount: 1 });

      await repository.save(modelCost);

      expect(mockPool.query).toHaveBeenCalled();
      expect(mockPool.query.mock.calls[0][0]).toContain("INSERT INTO model_costs");
      expect(mockPool.query.mock.calls[0][1]).toEqual([
        modelCost.id,
        modelCost.modelId,
        modelCost.usageCount,
        modelCost.costUsd,
        modelCost.period,
        modelCost.createdAt,
        modelCost.updatedAt,
      ]);
    });
  });

  describe("findByModelId", () => {
    it("should find a model cost entry by model ID", async () => {
      const now = new Date();
      const modelCost = new ModelCostEntity(
        "cost-123",
        "model-456",
        10,
        5.50,
        "2023-10",
        now,
        now
      );

      const mockRow = {
        id: modelCost.id,
        model_id: modelCost.modelId,
        usage_count: modelCost.usageCount,
        cost_usd: modelCost.costUsd,
        period: modelCost.period,
        created_at: modelCost.createdAt,
        updated_at: modelCost.updatedAt,
      };

      const mockResult: Partial<QueryResult> = {
        rows: [mockRow],
        rowCount: 1,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findByModelId("model-456");

      expect(result).not.toBeNull();
      expect(result!.id).toBe(modelCost.id);
      expect(result!.modelId).toBe(modelCost.modelId);
      expect(result!.usageCount).toBe(modelCost.usageCount);
      expect(result!.costUsd).toBe(modelCost.costUsd);
    });

    it("should return null when model cost entry is not found", async () => {
      const mockResult: Partial<QueryResult> = {
        rows: [],
        rowCount: 0,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findByModelId("non-existent-model");

      expect(result).toBeNull();
    });
  });

  describe("findByProviderAndModel", () => {
    it("should find model cost entries by provider and model", async () => {
      const now = new Date();
      const modelCost1 = new ModelCostEntity(
        "cost-123",
        "provider-model",
        10,
        5.50,
        "2023-10",
        now,
        now
      );

      const modelCost2 = new ModelCostEntity(
        "cost-456",
        "provider-model",
        15,
        8.25,
        "2023-09",
        now,
        now
      );

      const mockRows = [
        {
          id: modelCost1.id,
          model_id: modelCost1.modelId,
          usage_count: modelCost1.usageCount,
          cost_usd: modelCost1.costUsd,
          period: modelCost1.period,
          created_at: modelCost1.createdAt,
          updated_at: modelCost1.updatedAt,
        },
        {
          id: modelCost2.id,
          model_id: modelCost2.modelId,
          usage_count: modelCost2.usageCount,
          cost_usd: modelCost2.costUsd,
          period: modelCost2.period,
          created_at: modelCost2.createdAt,
          updated_at: modelCost2.updatedAt,
        }
      ];

      const mockResult: Partial<QueryResult> = {
        rows: mockRows,
        rowCount: 2,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findByProviderAndModel("provider", "model");

      expect(result).toHaveLength(2);
      expect(result[0].modelId).toBe("provider-model");
      expect(result[1].modelId).toBe("provider-model");
    });
  });

  describe("findAll", () => {
    it("should find all model cost entries", async () => {
      const now = new Date();
      const modelCost1 = new ModelCostEntity(
        "cost-123",
        "model-456",
        10,
        5.50,
        "2023-10",
        now,
        now
      );

      const modelCost2 = new ModelCostEntity(
        "cost-456",
        "model-789",
        15,
        8.25,
        "2023-10",
        now,
        now
      );

      const mockRows = [
        {
          id: modelCost1.id,
          model_id: modelCost1.modelId,
          usage_count: modelCost1.usageCount,
          cost_usd: modelCost1.costUsd,
          period: modelCost1.period,
          created_at: modelCost1.createdAt,
          updated_at: modelCost1.updatedAt,
        },
        {
          id: modelCost2.id,
          model_id: modelCost2.modelId,
          usage_count: modelCost2.usageCount,
          cost_usd: modelCost2.costUsd,
          period: modelCost2.period,
          created_at: modelCost2.createdAt,
          updated_at: modelCost2.updatedAt,
        }
      ];

      const mockResult: Partial<QueryResult> = {
        rows: mockRows,
        rowCount: 2,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findAll();

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe(modelCost1.id);
      expect(result[1].id).toBe(modelCost2.id);
    });
  });

  describe("deleteById", () => {
    it("should delete a model cost entry by ID", async () => {
      // Mock the SELECT query result
      const selectResult: Partial<QueryResult> = {
        rows: [{ model_id: "model-456" }],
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

      await repository.deleteById("cost-123");

      // Check that both queries were called
      expect(mockPool.query).toHaveBeenCalledTimes(2);
      expect(mockPool.query).toHaveBeenNthCalledWith(1, 
        "SELECT model_id FROM model_costs WHERE id = $1",
        ["cost-123"]
      );
      expect(mockPool.query).toHaveBeenNthCalledWith(2,
        "DELETE FROM model_costs WHERE id = $1",
        ["cost-123"]
      );
    });
  });

  describe("updateCost", () => {
    it("should update cost for a model cost entry", async () => {
      mockPool.query.mockResolvedValue({ rowCount: 1 });

      await repository.updateCost("cost-123", 2.50, 1.75);

      expect(mockPool.query).toHaveBeenCalled();
      expect(mockPool.query.mock.calls[0][0]).toContain("UPDATE model_costs");
      expect(mockPool.query.mock.calls[0][0]).toContain("SET cost_usd = cost_usd + $1");
      expect(mockPool.query.mock.calls[0][0]).toContain("usage_count = usage_count + 1");
      expect(mockPool.query.mock.calls[0][1]).toEqual([4.25, "cost-123"]); // 2.50 + 1.75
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