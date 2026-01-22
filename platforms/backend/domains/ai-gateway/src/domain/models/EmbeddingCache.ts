export interface EmbeddingCache {
  id: string;
  inputHash: string;
  vectorRef: string;
  createdAt: Date;
  ttl: Date;
}

export class EmbeddingCacheEntity implements EmbeddingCache {
  id: string;
  inputHash: string;
  vectorRef: string;
  createdAt: Date;
  ttl: Date;

  constructor(
    id: string,
    inputHash: string,
    vectorRef: string,
    createdAt: Date,
    ttl: Date,
  ) {
    this.id = id;
    this.inputHash = inputHash;
    this.vectorRef = vectorRef;
    this.createdAt = createdAt;
    this.ttl = ttl;
  }

  static create(
    inputHash: string,
    vectorRef: string,
    ttlHours: number = 168, // 7 days default
  ): EmbeddingCacheEntity {
    const now = new Date();
    const ttl = new Date(now.getTime() + ttlHours * 60 * 60 * 1000);

    return new EmbeddingCacheEntity(
      this.generateId(),
      inputHash,
      vectorRef,
      now,
      ttl,
    );
  }

  private static generateId(): string {
    return `emb_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  isExpired(): boolean {
    return new Date() > this.ttl;
  }
}
