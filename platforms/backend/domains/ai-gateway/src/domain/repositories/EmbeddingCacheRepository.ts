import { EmbeddingCache } from "../models/EmbeddingCache";

export interface EmbeddingCacheRepository {
  save(embedding: EmbeddingCache): Promise<void>;
  findByText(text: string): Promise<EmbeddingCache | null>;
  findByVectorRef(vectorRef: string): Promise<EmbeddingCache | null>;
  deleteByVectorRef(vectorRef: string): Promise<void>;
  deleteExpired(): Promise<number>;
}
