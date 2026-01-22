export interface TrendingTopic {
  id: string;
  text: string;
  type: string;
  score: number;
  engagementBaseline: number;
  currentEngagement: number;
  scope: 'global' | 'region';
  region?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class TrendingTopicEntity implements TrendingTopic {
  id: string;
  text: string;
  type: string;
  score: number;
  engagementBaseline: number;
  currentEngagement: number;
  scope: 'global' | 'region';
  region?: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    text: string,
    type: string,
    score: number,
    engagementBaseline: number,
    currentEngagement: number,
    scope: 'global' | 'region',
    region: string | undefined,
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.text = text;
    this.type = type;
    this.score = score;
    this.engagementBaseline = engagementBaseline;
    this.currentEngagement = currentEngagement;
    this.scope = scope;
    this.region = region;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    text: string,
    type: string,
    engagementBaseline: number,
    currentEngagement: number,
    scope: 'global' | 'region',
    region?: string
  ): TrendingTopicEntity {
    const now = new Date();
    const score = this.calculateScore(engagementBaseline, currentEngagement);
    
    return new TrendingTopicEntity(
      this.generateId(),
      text,
      type,
      score,
      engagementBaseline,
      currentEngagement,
      scope,
      region,
      now,
      now
    );
  }

  private static generateId(): string {
    return `tt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private static calculateScore(baseline: number, current: number): number {
    if (baseline === 0) return 0;
    return (current / baseline) - 1; // Return engagement multiplier above baseline
  }

  updateEngagement(currentEngagement: number): void {
    this.currentEngagement = currentEngagement;
    this.score = TrendingTopicEntity.calculateScore(this.engagementBaseline, currentEngagement);
    this.updatedAt = new Date();
  }

  isTrending(threshold: number = 3.0): boolean {
    return this.score > threshold;
  }
}