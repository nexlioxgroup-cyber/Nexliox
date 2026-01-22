import { Message, MessageType } from "../models/Message";

export interface MessageRepository {
  create(
    message: Omit<Message, "id" | "createdAt" | "updatedAt" | "sequenceNumber">,
  ): Promise<Message>;
  findById(id: string): Promise<Message | null>;
  findByConversationId(
    conversationId: string,
    limit?: number,
    offset?: number,
  ): Promise<Message[]>;
  findByContentType(contentType: MessageType): Promise<Message[]>;
  searchMessages(query: string, limit?: number, offset?: number): Promise<Message[]>;
  update(id: string, updates: Partial<Message>): Promise<Message>;
  delete(id: string): Promise<void>;
  softDelete(id: string): Promise<void>;
  findExpiredMessages(limit?: number): Promise<Message[]>;

  // DSR compliance methods
  deleteByUserId(userId: string): Promise<void>;
  exportByUserId(userId: string): Promise<Message[]>;

  // Method for conversation compaction
  archiveOldMessages(conversationId: string, cutoffDate: Date): Promise<number>;
}
