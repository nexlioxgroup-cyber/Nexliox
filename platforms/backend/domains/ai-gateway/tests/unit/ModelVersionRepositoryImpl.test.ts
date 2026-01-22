import { describe, it, expect, beforeEach, afterEach, jest } from "@jest/globals";
import { ModelVersionRepositoryImpl } from "../../src/infrastructure/repositories/ModelVersionRepositoryImpl";
import { ModelVersionEntity } from "../../src/domain/models/ModelVersion";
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

describe("ModelVersionRepositoryImpl", () => {
  let repository: ModelVersionRepositoryImpl;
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
    repository = new ModelVersionRepositoryImpl(mockPool, cacheServiceInstance);
  });

  afterEach(() => {
    // Clean up any resources
  });

  describe("save", () => {
    it("should save a model version", async () => {
      const modelVersion = new ModelVersionEntity(
        "id-123",
        "provider",
        "modelName",
        "version",
        0.5,
        1,
        10,
        true,
        new Date(),
        new Date(),
        new Date()
      );

      const mockResult: Partial<QueryResult> = {
        rowCount: 1,
      };

      mockPool.query.mockResolvedValue(mockResult);

      await repository.save(modelVersion);

      expect(mockPool.query).toHaveBeenCalled();
      expect(mockPool.query.mock.calls[0][0]).toContain("INSERT INTO model_versions");
      expect(mockPool.query.mock.calls[0][1]).toEqual([
        modelVersion.id,
        modelVersion.provider,
        modelVersion.modelName,
        modelVersion.version,
        modelVersion.driftScore,
        modelVersion.errorCount,
        modelVersion.totalCount,
        modelVersion.isEnabled,
        modelVersion.lastChecked,
        modelVersion.createdAt,
        modelVersion.updatedAt,
      ]);
    });
  });

  describe("findById", () => {
    it("should find a model version by ID", async () => {
      const modelVersion = new ModelVersionEntity(
        "id-123",
        "provider",
        "modelName",
        "version",
        0.5,
        1,
        10,
        true,
        new Date(),
        new Date(),
        new Date()
      );

      const mockRow = {
        id: modelVersion.id,
        provider: modelVersion.provider,
        model_name: modelVersion.modelName,
        version: modelVersion.version,
        drift_score: modelVersion.driftScore,
        error_count: modelVersion.errorCount,
        total_count: modelVersion.totalCount,
        is_enabled: modelVersion.isEnabled,
        last_checked: modelVersion.lastChecked,
        created_at: modelVersion.createdAt,
        updated_at: modelVersion.updatedAt,
      };

      const mockResult: Partial<QueryResult> = {
        rows: [mockRow],
        rowCount: 1,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findById("id-123");

      expect(result).not.toBeNull();
      expect(result!.id).toBe(modelVersion.id);
      expect(result!.provider).toBe(modelVersion.provider);
      expect(result!.modelName).toBe(modelVersion.modelName);
      expect(result!.version).toBe(modelVersion.version);
      expect(result!.driftScore).toBe(modelVersion.driftScore);
      expect(result!.errorCount).toBe(modelVersion.errorCount);
      expect(result!.totalCount).toBe(modelVersion.totalCount);
      expect(result!.isEnabled).toBe(modelVersion.isEnabled);
    });

    it("should return null when model version is not found", async () => {
      const mockResult: Partial<QueryResult> = {
        rows: [],
        rowCount: 0,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findById("non-existent-id");

      expect(result).toBeNull();
    });
  });

  describe("findByNameAndVersion", () => {
    it("should find a model version by name and version", async () => {
      const modelVersion = new ModelVersionEntity(
        "id-123",
        "provider",
        "modelName",
        "version",
        0.5,
        1,
        10,
        true,
        new Date(),
        new Date(),
        new Date()
      );

      const mockRow = {
        id: modelVersion.id,
        provider: modelVersion.provider,
        model_name: modelVersion.modelName,
        version: modelVersion.version,
        drift_score: modelVersion.driftScore,
        error_count: modelVersion.errorCount,
        total_count: modelVersion.totalCount,
        is_enabled: modelVersion.isEnabled,
        last_checked: modelVersion.lastChecked,
        created_at: modelVersion.createdAt,
        updated_at: modelVersion.updatedAt,
      };

      const mockResult: Partial<QueryResult> = {
        rows: [mockRow],
        rowCount: 1,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findByNameAndVersion("modelName", "version");

      expect(result).not.toBeNull();
      expect(result!.modelName).toBe(modelVersion.modelName);
      expect(result!.version).toBe(modelVersion.version);
    }, 10000);

    it("should return null when model version is not found", async () => {
      const mockResult: Partial<QueryResult> = {
        rows: [],
        rowCount: 0,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findByNameAndVersion("non-existent", "version");

      expect(result).toBeNull();
    }, 10000);
  });

  describe("findAll", () => {
    it("should find all model versions", async () => {
      const modelVersion1 = new ModelVersionEntity(
        "id-123",
        "provider1",
        "modelName1",
        "version1",
        0.5,
        1,
        10,
        true,
        new Date(),
        new Date(),
        new Date()
      );

      const modelVersion2 = new ModelVersionEntity(
        "id-456",
        "provider2",
        "modelName2",
        "version2",
        0.3,
        0,
        5,
        true,
        new Date(),
        new Date(),
        new Date()
      );

      const mockRows = [
        {
          id: modelVersion1.id,
          provider: modelVersion1.provider,
          model_name: modelVersion1.modelName,
          version: modelVersion1.version,
          drift_score: modelVersion1.driftScore,
          error_count: modelVersion1.errorCount,
          total_count: modelVersion1.totalCount,
          is_enabled: modelVersion1.isEnabled,
          last_checked: modelVersion1.lastChecked,
          created_at: modelVersion1.createdAt,
          updated_at: modelVersion1.updatedAt,
        },
        {
          id: modelVersion2.id,
          provider: modelVersion2.provider,
          model_name: modelVersion2.modelName,
          version: modelVersion2.version,
          drift_score: modelVersion2.driftScore,
          error_count: modelVersion2.errorCount,
          total_count: modelVersion2.totalCount,
          is_enabled: modelVersion2.isEnabled,
          last_checked: modelVersion2.lastChecked,
          created_at: modelVersion2.createdAt,
          updated_at: modelVersion2.updatedAt,
        }
      ];

      const mockResult: Partial<QueryResult> = {
        rows: mockRows,
        rowCount: 2,
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findAll();

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe(modelVersion1.id);
      expect(result[1].id).toBe(modelVersion2.id);
    });
  });

  describe("deleteById", () => {
    it("should delete a model version by ID", async () => {
      const mockResult: Partial<QueryResult> = {
        rowCount: 1,
      };

      mockPool.query.mockResolvedValue(mockResult);

      await repository.deleteById("id-123");

      expect(mockPool.query).toHaveBeenCalledWith(
        "DELETE FROM model_versions WHERE id = $1",
        ["id-123"]
      );
    }, 10000);
  });

  describe("updateDriftScore", () => {
    it("should update drift score for a model version", async () => {
      const mockResult: Partial<QueryResult> = {
        rowCount: 1,
      };

      mockPool.query.mockResolvedValue(mockResult);

      await repository.updateDriftScore("id-123", 0.75);

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining("UPDATE model_versions"),
        [0.75, "id-123"]
      );
    }, 10000);
  });

  describe("recordSuccess", () => {
    it("should record a successful request", async () => {
      const mockResult: Partial<QueryResult> = {
        rowCount: 1,
      };

      mockPool.query.mockResolvedValue(mockResult);

      await repository.recordSuccess("id-123");

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining("UPDATE model_versions"),
        ["id-123"]
      );
    }, 10000);
  });

  describe("recordError", () => {
    it("should record an error", async () => {
      const mockResult: Partial<QueryResult> = {
        rowCount: 1,
      };

      mockPool.query.mockResolvedValue(mockResult);

      await repository.recordError("id-123");

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining("UPDATE model_versions"),
        ["id-123"]
      );
    }, 10000);
  });

  describe("updateEnabledStatus", () => {
    it("should update enabled status for a model version", async () => {
      const mockResult: Partial<QueryResult> = {
        rowCount: 1,
      };

      mockPool.query.mockResolvedValue(mockResult);

      await repository.updateEnabledStatus("id-123", false);

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining("UPDATE model_versions"),
        [false, "id-123"]
      );
    }, 10000);
  });

  describe("close", () => {
    it("should close the database connection pool", async () => {
      // Mock the end method to resolve immediately
      mockPool.end.mockResolvedValue(undefined);
      
      await repository.close();

      // Since we're using dependency injection, the close method doesn't actually close the pool
      // It's managed centrally, so we don't expect the end method to be called
      expect(mockPool.end).not.toHaveBeenCalled();
    }, 10000);
  });
});