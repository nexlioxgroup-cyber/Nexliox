export interface ConversationMember {
  id: string;
  conversationId: string;
  userId: string;
  role: string;
  lastReadMessageId?: string;
  joinedAt: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
