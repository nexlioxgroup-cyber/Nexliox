import { MessageStatus, MessageStatusType } from "../models/Message";

export interface MessageStatusRepository {
  create(
    status: Omit<MessageStatus, "id" | "createdAt" | "updatedAt">,
  ): Promise<MessageStatus>;
  findByMessageId(messageId: string): Promise<MessageStatus[]>;
  findByUserId(userId: string): Promise<MessageStatus[]>;
  findByMessageIdAndUserId(
    messageId: string,
    userId: string,
  ): Promise<MessageStatus | null>;
  findUndeliveredMessages(
    limit?: number,
  ): Promise<Array<{ messageId: string; userId: string }>>;
  update(id: string, updates: Partial<MessageStatus>): Promise<MessageStatus>;
  delete(id: string): Promise<void>;
}
