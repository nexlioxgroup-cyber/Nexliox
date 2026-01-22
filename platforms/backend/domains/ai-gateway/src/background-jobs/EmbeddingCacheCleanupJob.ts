import { EmbeddingCacheRepository } from "../domain/repositories/EmbeddingCacheRepository";

export class EmbeddingCacheCleanupJob {
  constructor(private embeddingRepository: EmbeddingCacheRepository) {}

  async execute(): Promise<void> {
    try {
      const deletedCount = await this.embeddingRepository.deleteExpired();
      console.log(`Cleaned up ${deletedCount} expired embedding cache entries`);
    } catch (error) {
      console.error("Error in EmbeddingCacheCleanupJob:", error);
      throw error;
    }
  }
}
