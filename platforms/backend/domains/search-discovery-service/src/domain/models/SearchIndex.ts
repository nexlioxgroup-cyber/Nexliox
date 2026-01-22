export interface SearchIndex {
  id: string;
  canonicalId: string;
  type: string;
  text: string;
  embeddingsRef?: string;
  privacyFlags: {
    searchVisibility: boolean;
  };
  timestamps: {
    createdAt: Date;
    updatedAt: Date;
  };
  popularitySignals: {
    viewCount: number;
    likeCount: number;
    shareCount: number;
  };
  location?: {
    lat: number;
    lon: number;
  };
  ownerId?: string;
  metadata?: any;
}

export class SearchIndexEntity implements SearchIndex {
  id: string;
  canonicalId: string;
  type: string;
  text: string;
  embeddingsRef?: string;
  privacyFlags: {
    searchVisibility: boolean;
  };
  timestamps: {
    createdAt: Date;
    updatedAt: Date;
  };
  popularitySignals: {
    viewCount: number;
    likeCount: number;
    shareCount: number;
  };
  ownerId?: string;
  metadata?: any;
  location?: {
    lat: number;
    lon: number;
  };

  constructor(
    id: string,
    canonicalId: string,
    type: string,
    text: string,
    embeddingsRef: string | undefined,
    privacyFlags: { searchVisibility: boolean },
    timestamps: { createdAt: Date; updatedAt: Date },
    popularitySignals: { viewCount: number; likeCount: number; shareCount: number },
    ownerId?: string,
    metadata?: any,
    location?: { lat: number; lon: number }
  ) {
    this.id = id;
    this.canonicalId = canonicalId;
    this.type = type;
    this.text = text;
    this.embeddingsRef = embeddingsRef;
    this.privacyFlags = privacyFlags;
    this.timestamps = timestamps;
    this.popularitySignals = popularitySignals;
    this.ownerId = ownerId;
    this.metadata = metadata;
    this.location = location;
  }

  static create(
    canonicalId: string,
    type: string,
    text: string,
    embeddingsRef: string | undefined,
    privacyFlags: { searchVisibility: boolean },
    popularitySignals: { viewCount: number; likeCount: number; shareCount: number },
    ownerId?: string,
    metadata?: any,
    location?: { lat: number; lon: number }
  ): SearchIndexEntity {
    const now = new Date();
    return new SearchIndexEntity(
      this.generateId(),
      canonicalId,
      type,
      text,
      embeddingsRef,
      privacyFlags,
      {
        createdAt: now,
        updatedAt: now,
      },
      popularitySignals,
      ownerId,
      metadata,
      location
    );
  }

  private static generateId(): string {
    return `idx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  updateText(text: string): void {
    this.text = text;
    this.timestamps.updatedAt = new Date();
  }

  updatePopularitySignals(signals: { viewCount: number; likeCount: number; shareCount: number }): void {
    this.popularitySignals = signals;
    this.timestamps.updatedAt = new Date();
  }

  shouldBeIndexed(): boolean {
    return this.privacyFlags.searchVisibility;
  }
}