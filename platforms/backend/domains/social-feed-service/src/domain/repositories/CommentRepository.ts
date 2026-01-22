import { Comment } from '../models/Comment';
import { AdvancedComment } from '../models/AdvancedComment';

export interface CommentRepository {
  create(comment: Omit<Comment, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt' | 'likesCount' | 'repliesCount'>): Promise<Comment>;
  findById(id: string): Promise<Comment | null>;
  findByPostId(postId: string): Promise<Comment[]>;
  findByUserId(userId: string): Promise<Comment[]>;
  findByParentCommentId(parentCommentId: string): Promise<Comment[]>;
  update(id: string, updates: Partial<Comment>): Promise<Comment>;
  delete(id: string): Promise<void>;
  incrementLikesCount(id: string): Promise<void>;
  decrementLikesCount(id: string): Promise<void>;
  incrementRepliesCount(id: string): Promise<void>;
  decrementRepliesCount(id: string): Promise<void>;
  
  // Advanced comment methods
  addLikeReason(id: string, reason: string): Promise<AdvancedComment>;
  addDislikeReason(id: string, reason: string): Promise<AdvancedComment>;
  addOpinion(id: string, opinion: string): Promise<AdvancedComment>;
  getAdvancedCommentById(id: string): Promise<AdvancedComment | null>;
}