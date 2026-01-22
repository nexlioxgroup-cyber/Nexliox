export interface Post {
  id: string;
  userId: string;
  content: string;
  mediaUrls?: string[];
  visibility: 'public' | 'followers_only' | 'private';
  tags?: string[];
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}