export interface Reaction {
  id: string;
  messageId: string;
  userId: string;
  reactionType: string; // e.g., 'like', 'love', 'laugh', 'sad', 'angry', etc.
  createdAt: Date;
  updatedAt: Date;
}
