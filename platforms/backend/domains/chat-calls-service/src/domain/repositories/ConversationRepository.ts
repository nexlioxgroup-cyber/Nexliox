import { Conversation, ConversationType } from "../models/Conversation";

export interface ConversationRepository {
  create(
    conversation: Omit<Conversation, "id" | "createdAt" | "updatedAt">,
  ): Promise<Conversation>;
  findById(id: string): Promise<Conversation | null>;
  findByCreatorId(creatorId: string): Promise<Conversation[]>;
  findByType(type: ConversationType): Promise<Conversation[]>;
  update(id: string, updates: Partial<Conversation>): Promise<Conversation>;
  delete(id: string): Promise<void>;
  softDelete(id: string): Promise<void>;

  // DSR compliance methods
  deleteByUserId(userId: string): Promise<void>;
  exportByUserId(userId: string): Promise<Conversation[]>;

  // Method for conversation compaction
  findConversationsWithOldMessages(
    cutoffDate: Date,
    minMessageCount: number,
  ): Promise<Conversation[]>;
}
