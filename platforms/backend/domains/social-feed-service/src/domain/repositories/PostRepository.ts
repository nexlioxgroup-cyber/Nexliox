import { Post } from '../models/Post';

export interface PostRepository {
  create(post: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'likesCount' | 'commentsCount' | 'sharesCount'>): Promise<Post>;
  findById(id: string): Promise<Post | null>;
  findByUserId(userId: string): Promise<Post[]>;
  findByUserIdWithPagination(userId: string, limit: number, offset: number): Promise<Post[]>;
  update(id: string, updates: Partial<Post>): Promise<Post>;
  delete(id: string): Promise<void>;
  findAll(limit: number, offset: number): Promise<Post[]>;
  findByTag(tag: string): Promise<Post[]>;
  incrementLikesCount(id: string): Promise<void>;
  decrementLikesCount(id: string): Promise<void>;
  incrementCommentsCount(id: string): Promise<void>;
  decrementCommentsCount(id: string): Promise<void>;
  incrementSharesCount(id: string): Promise<void>;
  decrementSharesCount(id: string): Promise<void>;
}