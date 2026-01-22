import { ContentItem } from '../models/ContentItem';

export interface ContentItemRepository {
  findById(id: string): Promise<ContentItem | null>;
  findByCategory(category: string): Promise<ContentItem[]>;
  findByTags(tags: string[]): Promise<ContentItem[]>;
  findByAuthorId(authorId: string): Promise<ContentItem[]>;
  findPopular(limit: number): Promise<ContentItem[]>;
  findLatest(limit: number): Promise<ContentItem[]>;
  save(contentItem: ContentItem): Promise<ContentItem>;
  update(contentItem: ContentItem): Promise<ContentItem>;
  delete(id: string): Promise<void>;
}