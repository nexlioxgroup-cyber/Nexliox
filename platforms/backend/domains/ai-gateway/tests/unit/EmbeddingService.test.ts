import { describe, it, expect, beforeEach } from "@jest/globals";
import { EmbeddingService } from "../../src/application/services/EmbeddingService";

describe("EmbeddingService", () => {
  let embeddingService: EmbeddingService;

  beforeEach(() => {
    embeddingService = new EmbeddingService();
  });

  describe("constructor", () => {
    it("should create an EmbeddingService instance", () => {
      expect(embeddingService).toBeDefined();
      expect(embeddingService).toBeInstanceOf(EmbeddingService);
    });
  });

  describe("cacheEmbedding", () => {
    it("should cache an embedding with default TTL", () => {
      const inputHash = "test-hash-123";
      const vectorRef = "vector-ref-456";
      
      const result = embeddingService.cacheEmbedding(inputHash, vectorRef);
      
      expect(result).toBeDefined();
      expect(result.inputHash).toBe(inputHash);
      expect(result.vectorRef).toBe(vectorRef);
      expect(result.ttl).toBeInstanceOf(Date);
    });

    it("should cache an embedding with custom TTL", () => {
      const inputHash = "test-hash-789";
      const vectorRef = "vector-ref-012";
      const ttlHours = 24;
      
      const result = embeddingService.cacheEmbedding(inputHash, vectorRef, ttlHours);
      
      expect(result).toBeDefined();
      expect(result.inputHash).toBe(inputHash);
      expect(result.vectorRef).toBe(vectorRef);
    });
  });

  describe("getCachedEmbedding", () => {
    it("should retrieve a cached embedding", () => {
      const inputHash = "test-hash-123";
      const vectorRef = "vector-ref-456";
      embeddingService.cacheEmbedding(inputHash, vectorRef);
      
      const result = embeddingService.getCachedEmbedding(inputHash);
      
      expect(result).toBeDefined();
      expect(result!.inputHash).toBe(inputHash);
      expect(result!.vectorRef).toBe(vectorRef);
    });

    it("should return null for non-existent cache entry", () => {
      const result = embeddingService.getCachedEmbedding("non-existent-hash");
      
      expect(result).toBeNull();
    });

    it("should return null for expired cache entry", () => {
      const inputHash = "test-hash-expired";
      const vectorRef = "vector-ref-expired";
      
      // Cache with negative TTL to simulate expired entry
      const cacheEntry = embeddingService.cacheEmbedding(inputHash, vectorRef, -1);
      
      // Manually set the TTL to a past date to ensure expiration
      (cacheEntry as any).ttl = new Date(Date.now() - 1000);
      
      const result = embeddingService.getCachedEmbedding(inputHash);
      
      expect(result).toBeNull();
    });
  });

  describe("removeExpiredEntries", () => {
    it("should remove expired entries and return count", () => {
      // Cache entries normally first
      const entry1 = embeddingService.cacheEmbedding("hash-1", "vector-1", 168);
      const entry2 = embeddingService.cacheEmbedding("hash-2", "vector-2", 168);
      
      // Add one non-expired entry
      const entry3 = embeddingService.cacheEmbedding("hash-3", "vector-3", 168);
      
      // Manually expire the first two entries by manipulating their TTL
      (entry1 as any).ttl = new Date(Date.now() - 1000); // Expired 1 second ago
      (entry2 as any).ttl = new Date(Date.now() - 1000); // Expired 1 second ago
      
      const removedCount = embeddingService.removeExpiredEntries();
      
      expect(removedCount).toBe(2);
      
      // Verify expired entries are removed
      expect(embeddingService.getCachedEmbedding("hash-1")).toBeNull();
      expect(embeddingService.getCachedEmbedding("hash-2")).toBeNull();
      
      // Verify non-expired entry still exists
      const nonExpired = embeddingService.getCachedEmbedding("hash-3");
      expect(nonExpired).toBeDefined();
      expect(nonExpired!.inputHash).toBe("hash-3");
    });

    it("should return 0 when no entries are expired", () => {
      embeddingService.cacheEmbedding("hash-1", "vector-1", 168);
      embeddingService.cacheEmbedding("hash-2", "vector-2", 168);
      
      const removedCount = embeddingService.removeExpiredEntries();
      
      expect(removedCount).toBe(0);
      
      // Verify entries still exist
      expect(embeddingService.getCachedEmbedding("hash-1")).toBeDefined();
      expect(embeddingService.getCachedEmbedding("hash-2")).toBeDefined();
    });

    it("should return 0 when cache is empty", () => {
      const removedCount = embeddingService.removeExpiredEntries();
      
      expect(removedCount).toBe(0);
    });
  });

  describe("storeVector", () => {
    it("should not throw error when storing vector without Pinecone client", async () => {
      await expect(embeddingService.storeVector("vector-ref", [1, 2, 3])).resolves.not.toThrow();
    });
  });

  describe("queryVectors", () => {
    it("should return empty array when querying without Pinecone client", async () => {
      const results = await embeddingService.queryVectors([1, 2, 3]);
      
      expect(results).toEqual([]);
    });
  });
});