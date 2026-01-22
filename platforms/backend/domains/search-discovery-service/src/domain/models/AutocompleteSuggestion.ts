export interface AutocompleteSuggestion {
  id: string;
  queryText: string;
  type: string;
  score: number;
  usageCount: number;
  lastUsedAt: Date;
  createdAt: Date;
}

export class AutocompleteSuggestionEntity implements AutocompleteSuggestion {
  id: string;
  queryText: string;
  type: string;
  score: number;
  usageCount: number;
  lastUsedAt: Date;
  createdAt: Date;

  constructor(
    id: string,
    queryText: string,
    type: string,
    score: number,
    usageCount: number,
    lastUsedAt: Date,
    createdAt: Date
  ) {
    this.id = id;
    this.queryText = queryText;
    this.type = type;
    this.score = score;
    this.usageCount = usageCount;
    this.lastUsedAt = lastUsedAt;
    this.createdAt = createdAt;
  }

  static create(
    queryText: string,
    type: string,
    score: number = 1.0
  ): AutocompleteSuggestionEntity {
    const now = new Date();
    return new AutocompleteSuggestionEntity(
      this.generateId(),
      queryText,
      type,
      score,
      1,
      now,
      now
    );
  }

  private static generateId(): string {
    return `ac_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  incrementUsage(): void {
    this.usageCount += 1;
    this.lastUsedAt = new Date();
    this.updateScore();
  }

  private updateScore(): void {
    // Simple decay algorithm: score decays by 0.85 per day
    const daysSinceCreation = (Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24);
    this.score = this.usageCount * Math.pow(0.85, daysSinceCreation);
  }

  isExpired(): boolean {
    // Expire after 30 days of no usage
    const daysSinceLastUse = (Date.now() - this.lastUsedAt.getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceLastUse > 30;
  }
}