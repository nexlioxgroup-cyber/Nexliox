import { Like } from '../models/Like';

export interface LikeRepository {
  create(like: Omit<Like, 'id' | 'createdAt'>): Promise<Like>;
  findByUserIdAndTarget(userId: string, targetId: string, targetType: string): Promise<Like | null>;
  findByTarget(targetId: string, targetType: string): Promise<Like[]>;
  delete(id: string): Promise<void>;
  deleteByUserAndTarget(userId: string, targetId: string, targetType: string): Promise<void>;
}