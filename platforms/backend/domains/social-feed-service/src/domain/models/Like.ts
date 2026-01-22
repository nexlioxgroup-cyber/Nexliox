export interface Like {
  id: string;
  userId: string;
  targetId: string;
  targetType: 'post' | 'comment';
  reactionType: string;
  createdAt: Date;
}