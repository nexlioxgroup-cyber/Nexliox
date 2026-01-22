export interface ContentItem {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
  engagementScore: number;
  safetyPenalty?: number;
}

export class ContentItemEntity implements ContentItem {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
  engagementScore: number;
  safetyPenalty?: number;

  constructor(
    id: string,
    title: string,
    description: string,
    category: string,
    tags: string[],
    authorId: string,
    createdAt: Date,
    updatedAt: Date,
    engagementScore: number,
    safetyPenalty?: number
  ) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.category = category;
    this.tags = tags;
    this.authorId = authorId;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.engagementScore = engagementScore;
    this.safetyPenalty = safetyPenalty;
  }

  static create(
    title: string,
    description: string,
    category: string,
    tags: string[],
    authorId: string,
    safetyPenalty?: number
  ): ContentItemEntity {
    return new ContentItemEntity(
      crypto.randomUUID(),
      title,
      description,
      category,
      tags,
      authorId,
      new Date(),
      new Date(),
      0,
      safetyPenalty
    );
  }

  updateEngagementScore(score: number): void {
    this.engagementScore = score;
    this.updatedAt = new Date();
  }

  addTag(tag: string): void {
    if (!this.tags.includes(tag)) {
      this.tags.push(tag);
      this.updatedAt = new Date();
    }
  }
}