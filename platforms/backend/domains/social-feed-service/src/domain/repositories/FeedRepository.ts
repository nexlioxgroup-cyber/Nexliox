import { Feed } from '../models/Feed';

export interface FeedRepository {
  create(feed: Omit<Feed, 'id' | 'lastUpdated'>): Promise<Feed>;
  findByUserIdAndType(userId: string, feedType: string): Promise<Feed | null>;
  update(id: string, updates: Partial<Feed>): Promise<Feed>;
  updatePostIds(id: string, postIds: string[]): Promise<Feed>;
  delete(id: string): Promise<void>;
}