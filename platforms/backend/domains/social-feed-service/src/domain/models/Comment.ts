export interface Comment {
  id: string;
  postId: string;
  userId: string;
  parentCommentId?: string;
  content: string;
  likesCount: number;
  repliesCount: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}