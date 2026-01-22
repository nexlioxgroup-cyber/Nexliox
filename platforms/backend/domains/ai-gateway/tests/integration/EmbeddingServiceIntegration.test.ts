import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import { EmbeddingService } from "../../src/application/services/EmbeddingService";

describe("EmbeddingService Integration Tests", () => {
  let embeddingService: EmbeddingService;

  beforeAll(() => {
    // Initialize real instances for integration testing
    embeddingService = new EmbeddingService();
  });

  it("should cache and retrieve embeddings", () => {
    // Arrange
    const inputHash = "test-hash-123";
    const vectorRef = "vector-ref-456";
    
    // Act
    const result = embeddingService.cacheEmbedding(inputHash, vectorRef);

    // Assert
    expect(result).toBeDefined();
    expect(result.inputHash).toBe(inputHash);
    expect(result.vectorRef).toBe(vectorRef);
  });

  it("should retrieve cached embeddings", () => {
    // Arrange
    const inputHash = "test-hash-789";
    const vectorRef = "vector-ref-012";
    embeddingService.cacheEmbedding(inputHash, vectorRef);

    // Act
    const result = embeddingService.getCachedEmbedding(inputHash);

    // Assert
    expect(result).toBeDefined();
    expect(result!.inputHash).toBe(inputHash);
    expect(result!.vectorRef).toBe(vectorRef);
  });

  it("should handle expired cache entries", () => {
    // Arrange
    const inputHash = "test-hash-expired";
    const vectorRef = "vector-ref-expired";
    
    // Cache with negative TTL to simulate expired entry
    const cacheEntry = embeddingService.cacheEmbedding(inputHash, vectorRef, -1);
    
    // Manually set the TTL to a past date to ensure expiration
    (cacheEntry as any).ttl = new Date(Date.now() - 1000);
    
    // Act
    const result = embeddingService.getCachedEmbedding(inputHash);

    // Assert
    expect(result).toBeNull(); // Should return null for expired entries
  });

  it("should remove expired entries", () => {
    // Arrange
    const inputHash1 = "test-hash-1";
    const vectorRef1 = "vector-ref-1";
    const inputHash2 = "test-hash-2";
    const vectorRef2 = "vector-ref-2";
    
    // Cache entries normally first
    const entry1 = embeddingService.cacheEmbedding(inputHash1, vectorRef1, 168);
    const entry2 = embeddingService.cacheEmbedding(inputHash2, vectorRef2, 168);
    
    // Add one non-expired entry
    const inputHash3 = "test-hash-3";
    const vectorRef3 = "vector-ref-3";
    embeddingService.cacheEmbedding(inputHash3, vectorRef3, 168);
    
    // Manually expire the first two entries by manipulating their TTL
    (entry1 as any).ttl = new Date(Date.now() - 1000); // Expired 1 second ago
    (entry2 as any).ttl = new Date(Date.now() - 1000); // Expired 1 second ago

    // Act
    const removedCount = embeddingService.removeExpiredEntries();
    
    // Assert
    expect(removedCount).toBe(2);
    
    // Verify expired entries are removed
    expect(embeddingService.getCachedEmbedding(inputHash1)).toBeNull();
    expect(embeddingService.getCachedEmbedding(inputHash2)).toBeNull();
    
    // Verify non-expired entry still exists
    const nonExpired = embeddingService.getCachedEmbedding(inputHash3);
    expect(nonExpired).toBeDefined();
    expect(nonExpired!.inputHash).toBe(inputHash3);
  });

  afterAll(() => {
    // Clean up test data by clearing the cache
    (embeddingService as any).cache.clear();
  });
});