export enum MessageType {
  TEXT = "text",
  IMAGE = "image",
  VIDEO = "video",
  AUDIO = "audio",
  FILE = "file",
  SYSTEM = "system",
}

export enum MessageStatusType {
  SENT = "sent",
  DELIVERED = "delivered",
  READ = "read",
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  sequenceNumber: number;
  contentType: MessageType;
  contentRef?: string;
  metadata: Record<string, any>;
  isEncrypted?: boolean;
  encryptionKeyId?: string;
  encryptedContent?: string;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface MessageStatus {
  id: string;
  messageId: string;
  userId: string;
  status: MessageStatusType;
  createdAt: Date;
  updatedAt: Date;
}
