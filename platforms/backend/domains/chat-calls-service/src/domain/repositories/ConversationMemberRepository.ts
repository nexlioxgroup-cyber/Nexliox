import { ConversationMember } from "../models/ConversationMember";

export interface ConversationMemberRepository {
  create(
    member: Omit<ConversationMember, "id" | "createdAt" | "updatedAt">,
  ): Promise<ConversationMember>;
  findByConversationId(conversationId: string): Promise<ConversationMember[]>;
  findByUserId(userId: string): Promise<ConversationMember[]>;
  findByConversationIdAndUserId(
    conversationId: string,
    userId: string,
  ): Promise<ConversationMember | null>;
  update(
    id: string,
    updates: Partial<ConversationMember>,
  ): Promise<ConversationMember>;
  delete(id: string): Promise<void>;
  deleteByConversationId(conversationId: string): Promise<void>;

  // DSR compliance methods
  deleteByUserId(userId: string): Promise<void>;
  exportByUserId(userId: string): Promise<ConversationMember[]>;
}
