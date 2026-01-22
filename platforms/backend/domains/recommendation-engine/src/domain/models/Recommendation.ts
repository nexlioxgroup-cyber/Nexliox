export interface Recommendation {
  id: string;
  userId: string;
  candidates: any[]; // JSONB field in database
  context: Record<string, any>; // JSONB field in database
  createdAt: Date;
  servedAt?: Date;
}

export interface RecommendationFeedback {
  id?: number;
  recommendationId: string;
  candidateId: string;
  feedback: string;
  timestamp: Date;
}

export class RecommendationEntity implements Recommendation {
  id: string;
  userId: string;
  candidates: any[];
  context: Record<string, any>;
  createdAt: Date;
  servedAt?: Date;

  constructor(
    id: string,
    userId: string,
    candidates: any[],
    context: Record<string, any>,
    createdAt: Date,
    servedAt?: Date
  ) {
    this.id = id;
    this.userId = userId;
    this.candidates = candidates;
    this.context = context;
    this.createdAt = createdAt;
    this.servedAt = servedAt;
  }

  static create(
    userId: string,
    candidates: any[],
    context: Record<string, any>
  ): RecommendationEntity {
    const now = new Date();

    return new RecommendationEntity(
      crypto.randomUUID(),
      userId,
      candidates,
      context,
      now,
      now
    );
  }

  isExpired(): boolean {
    // Recommendations don't expire in this schema
    return false;
  }

  updateServedAt(servedAt: Date): void {
    this.servedAt = servedAt;
  }
}