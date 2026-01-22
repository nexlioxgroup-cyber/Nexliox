import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { EmbeddingCacheCleanupJob } from "../../src/background-jobs/EmbeddingCacheCleanupJob";
import { EmbeddingCacheRepository } from "../../src/domain/repositories/EmbeddingCacheRepository";

describe("EmbeddingCacheCleanupJob", () => {
  let embeddingCacheCleanupJob: EmbeddingCacheCleanupJob;
  let mockEmbeddingRepository: jest.Mocked<EmbeddingCacheRepository>;

  beforeEach(() => {
    // Mock the EmbeddingCacheRepository
    mockEmbeddingRepository = {
      save: jest.fn(),
      findByText: jest.fn(),
      findByVectorRef: jest.fn(),
      deleteByVectorRef: jest.fn(),
      deleteExpired: jest.fn(),
      close: jest.fn(),
    } as unknown as jest.Mocked<EmbeddingCacheRepository>;
    
    embeddingCacheCleanupJob = new EmbeddingCacheCleanupJob(mockEmbeddingRepository);
  });

  describe("execute", () => {
    it("should clean up expired embedding cache entries and log results", async () => {
      const deletedCount = 5;
      mockEmbeddingRepository.deleteExpired.mockResolvedValue(deletedCount);
      
      // Spy on console.log to verify it's called
      const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});

      await embeddingCacheCleanupJob.execute();

      expect(mockEmbeddingRepository.deleteExpired).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith(
        `Cleaned up ${deletedCount} expired embedding cache entries`
      );

      consoleSpy.mockRestore();
    });

    it("should handle when no expired entries are found", async () => {
      mockEmbeddingRepository.deleteExpired.mockResolvedValue(0);
      
      // Spy on console.log to verify it's called
      const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});

      await embeddingCacheCleanupJob.execute();

      expect(mockEmbeddingRepository.deleteExpired).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Cleaned up 0 expired embedding cache entries"
      );

      consoleSpy.mockRestore();
    });

    it("should throw error and log when repository throws error", async () => {
      const errorMessage = "Database error";
      mockEmbeddingRepository.deleteExpired.mockRejectedValue(new Error(errorMessage));

      // Spy on console.error to verify it's called
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

      await expect(embeddingCacheCleanupJob.execute()).rejects.toThrow(errorMessage);

      expect(mockEmbeddingRepository.deleteExpired).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Error in EmbeddingCacheCleanupJob:",
        expect.any(Error)
      );

      consoleSpy.mockRestore();
    });
  });
});