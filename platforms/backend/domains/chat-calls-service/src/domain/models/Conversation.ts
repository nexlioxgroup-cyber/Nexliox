export enum ConversationType {
  DIRECT = "direct",
  GROUP = "group",
}

export enum ConversationRole {
  ADMIN = "admin",
  MODERATOR = "moderator",
  MEMBER = "member",
}

export interface Conversation {
  id: string;
  type: ConversationType;
  title?: string;
  creatorId: string;
  meta: Record<string, any>;
  e2eeEnabled?: boolean;
  e2eePublicKey?: string;
  e2eeKeySignature?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}
