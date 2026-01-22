// Message model
export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderPersonaId: string;
  recipientId?: string; // For 1:1 messages
  recipientPersonaId?: string;
  groupId?: string; // For group messages
  type: 'text' | 'image' | 'video' | 'audio' | 'file' | 'location' | 'contact' | 'system';
  content: string;
  mediaUrl?: string;
  replyToMessageId?: string;
  isEphemeral: boolean;
  ephemeralTtl?: Date; // Time to live for ephemeral messages
  status: 'sent' | 'delivered' | 'read' | 'failed';
  reactions: MessageReaction[];
  createdAt: Date;
  updatedAt: Date;
}

// Message reaction model
export interface MessageReaction {
  id: string;
  messageId: string;
  userId: string;
  reactionType: 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry' | 'supportive';
  createdAt: Date;
}

// Conversation model
export interface Conversation {
  id: string;
  type: 'direct' | 'group';
  name?: string; // For group conversations
  participants: string[]; // User IDs
  participantPersonas: { userId: string, personaId: string }[]; // User persona mapping
  isEphemeral: boolean;
  ephemeralTtl?: Date;
  lastMessageId?: string;
  lastMessageContent?: string;
  lastMessageAt?: Date;
  unreadCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// Call model
export interface Call {
  id: string;
  type: 'audio' | 'video';
  initiatorId: string;
  recipientId: string;
  conversationId: string;
  status: 'initiated' | 'ringing' | 'connected' | 'ended' | 'missed' | 'declined';
  startedAt?: Date;
  endedAt?: Date;
  duration?: number; // Duration in seconds
  createdAt: Date;
  updatedAt: Date;
}

// Call participant model
export interface CallParticipant {
  id: string;
  callId: string;
  userId: string;
  joinedAt?: Date;
  leftAt?: Date;
  isMuted: boolean;
  isVideoOn: boolean;
  createdAt: Date;
}

// Typing indicator model
export interface TypingIndicator {
  id: string;
  userId: string;
  conversationId: string;
  isTyping: boolean;
  createdAt: Date;
}