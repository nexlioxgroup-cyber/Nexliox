import {
  Conversation,
  ConversationType,
} from "../../domain/models/Conversation";
import { ConversationMember } from "../../domain/models/ConversationMember";
import {
  Message,
  MessageType,
  MessageStatus,
  MessageStatusType,
} from "../../domain/models/Message";
import { ConversationRepository } from "../../domain/repositories/ConversationRepository";
import { ConversationMemberRepository } from "../../domain/repositories/ConversationMemberRepository";
import { MessageRepository } from "../../domain/repositories/MessageRepository";
import { MessageStatusRepository } from "../../domain/repositories/MessageStatusRepository";
import { WebSocketServer } from "../../presentation/realtime/WebSocketServer";
import { SpamDetectionService } from "./SpamDetectionService";
import {
  NotificationService,
  PushNotificationPayload,
} from "./NotificationService";
import { EphemeralMessageService } from "./EphemeralMessageService";
import {
  EventBus,
  CacheService,
  MetricsService,
  Logger,
  publishEvent,
  getCachedOrFetch,
  withLatencyTracking,
  incrementCounter,
  recordGauge,
  generateUUID,
} from "./utils/BaseServiceUtils";
import { FileValidationUtil } from "./utils/FileValidationUtil";

export interface ChatService {
  // Conversation management
  createConversation(
    creatorId: string,
    type: ConversationType,
    title?: string,
    meta?: Record<string, any>,
    e2eeEnabled?: boolean,
    e2eePublicKey?: string,
    e2eeKeySignature?: string,
  ): Promise<Conversation>;
  getConversationById(id: string): Promise<Conversation | null>;
  updateConversation(
    id: string,
    updates: Partial<Conversation>,
  ): Promise<Conversation>;
  deleteConversation(id: string): Promise<void>;

  // Member management
  addMemberToConversation(
    conversationId: string,
    userId: string,
    role?: string,
  ): Promise<ConversationMember>;
  removeMemberFromConversation(
    conversationId: string,
    userId: string,
  ): Promise<void>;
  updateMemberRole(
    conversationId: string,
    userId: string,
    role: string,
  ): Promise<ConversationMember>;
  getConversationMembers(conversationId: string): Promise<ConversationMember[]>;

  // Message management
  sendMessage(
    conversationId: string,
    senderId: string,
    contentType: MessageType,
    contentRef?: string,
    metadata?: Record<string, any>,
    isEncrypted?: boolean,
    encryptionKeyId?: string,
    encryptedContent?: string,
  ): Promise<Message>;
  getMessages(
    conversationId: string,
    limit?: number,
    offset?: number,
  ): Promise<Message[]>;

  searchMessages(
    query: string,
    limit?: number,
    offset?: number,
  ): Promise<Message[]>;
  deleteMessage(messageId: string): Promise<void>;

  // Message status
  updateMessageStatus(
    messageId: string,
    userId: string,
    status: MessageStatusType,
  ): Promise<MessageStatus>;
  getMessageStatus(
    messageId: string,
    userId: string,
  ): Promise<MessageStatus | null>;

  // Ephemeral messages
  sendEphemeralMessage(
    conversationId: string,
    senderId: string,
    contentType: MessageType,
    ttlSeconds: number,
    contentRef?: string,
    metadata?: Record<string, any>,
    isEncrypted?: boolean,
    encryptionKeyId?: string,
    encryptedContent?: string,
  ): Promise<Message>;

  // Message expiration sweep
  expireMessagesSweep(): Promise<void>;

  // DSR compliance methods
  deleteUserData(userId: string): Promise<void>;
  exportUserData(userId: string): Promise<any>;

  // WebSocket integration
  setWebSocketServer(webSocketServer: WebSocketServer): void;

  // Offline delivery
  sendOfflineNotifications(
    message: Message,
    conversationId: string,
  ): Promise<void>;
  storeOfflineMessage(
    message: Message,
    userId: string,
    conversationId: string,
  ): Promise<void>;

  // Event publishing
  setEventBus(eventBus: EventBus): void;

  // Cache service
  setCacheService(cacheService: CacheService): void;

  // Metrics service
  setMetricsService(metricsService: MetricsService): void;

  // Logger
  setLogger(logger: Logger): void;
}

export class ChatServiceImpl implements ChatService {
  private webSocketServer: WebSocketServer | null = null;
  private eventBus: EventBus | null = null;
  private cacheService: CacheService | null = null;
  private metricsService: MetricsService | null = null;
  private logger: Logger | null = null;

  constructor(
    private conversationRepository: ConversationRepository,
    private conversationMemberRepository: ConversationMemberRepository,
    private messageRepository: MessageRepository,
    private messageStatusRepository: MessageStatusRepository,
    private spamDetectionService: SpamDetectionService,
    private notificationService: NotificationService,
    private ephemeralMessageService: EphemeralMessageService,
  ) {}

  setEventBus(eventBus: EventBus): void {
    this.eventBus = eventBus;
  }

  setCacheService(cacheService: CacheService): void {
    this.cacheService = cacheService;
  }

  setMetricsService(metricsService: MetricsService): void {
    this.metricsService = metricsService;
  }

  setLogger(logger: Logger): void {
    this.logger = logger;
  }

  setWebSocketServer(webSocketServer: WebSocketServer): void {
    this.webSocketServer = webSocketServer;
  }

  async createConversation(
    creatorId: string,
    type: ConversationType,
    title?: string,
    meta?: Record<string, any>,
    e2eeEnabled?: boolean,
    e2eePublicKey?: string,
    e2eeKeySignature?: string,
  ): Promise<Conversation> {
    const conversation = await this.conversationRepository.create({
      type,
      title,
      creatorId,
      meta: meta || {},
      e2eeEnabled,
      e2eePublicKey,
      e2eeKeySignature,
    });

    // Add creator as admin member
    await this.conversationMemberRepository.create({
      conversationId: conversation.id,
      userId: creatorId,
      role: "admin",
      joinedAt: new Date(),
    });

    // Publish event
    await publishEvent(
      this.eventBus,
      this.logger,
      "conversation.created",
      {
        conversationId: conversation.id,
        creatorId,
        type,
      },
      creatorId,
    );

    return conversation;
  }

  async getConversationById(id: string): Promise<Conversation | null> {
    return await withLatencyTracking(
      this.metricsService,
      this.logger,
      "getConversationById",
      async () => {
        return await getCachedOrFetch(
          this.cacheService,
          this.metricsService,
          this.logger,
          `conversation:${id}`,
          () => this.conversationRepository.findById(id),
        );
      },
    );
  }

  async updateConversation(
    id: string,
    updates: Partial<Conversation>,
  ): Promise<Conversation> {
    const conversation = await this.conversationRepository.update(id, updates);

    // Publish event
    await publishEvent(this.eventBus, this.logger, "conversation.updated", {
      conversationId: id,
      updates,
    });

    // Invalidate cache
    if (this.cacheService) {
      await this.cacheService.delete(`conversation:${id}`);
    }

    return conversation;
  }

  async deleteConversation(id: string): Promise<void> {
    // Delete all members first
    await this.conversationMemberRepository.deleteByConversationId(id);

    // Delete conversation
    await this.conversationRepository.softDelete(id);

    // Publish event
    await publishEvent(this.eventBus, this.logger, "conversation.deleted", {
      conversationId: id,
    });

    // Invalidate cache
    if (this.cacheService) {
      await this.cacheService.delete(`conversation:${id}`);
    }
  }

  async addMemberToConversation(
    conversationId: string,
    userId: string,
    role?: string,
  ): Promise<ConversationMember> {
    const member = await this.conversationMemberRepository.create({
      conversationId,
      userId,
      role: role || "member",
      joinedAt: new Date(),
    });

    // Publish event
    await publishEvent(
      this.eventBus,
      this.logger,
      "conversation.member.added",
      {
        conversationId,
        userId,
        role,
      },
      userId,
    );

    return member;
  }

  async removeMemberFromConversation(
    conversationId: string,
    userId: string,
  ): Promise<void> {
    const member =
      await this.conversationMemberRepository.findByConversationIdAndUserId(
        conversationId,
        userId,
      );
    if (member) {
      await this.conversationMemberRepository.delete(member.id);

      // Publish event
      await publishEvent(
        this.eventBus,
        this.logger,
        "conversation.member.removed",
        {
          conversationId,
          userId,
        },
        userId,
      );
    }
  }

  async updateMemberRole(
    conversationId: string,
    userId: string,
    role: string,
  ): Promise<ConversationMember> {
    const member =
      await this.conversationMemberRepository.findByConversationIdAndUserId(
        conversationId,
        userId,
      );
    if (!member) {
      throw new Error("User is not a member of this conversation");
    }

    const updatedMember = await this.conversationMemberRepository.update(
      member.id,
      { role },
    );

    // Publish event
    await publishEvent(
      this.eventBus,
      this.logger,
      "conversation.member.role.updated",
      {
        conversationId,
        userId,
        oldRole: member.role,
        newRole: role,
      },
      userId,
    );

    return updatedMember;
  }

  async getConversationMembers(
    conversationId: string,
  ): Promise<ConversationMember[]> {
    return await withLatencyTracking(
      this.metricsService,
      this.logger,
      "getConversationMembers",
      async () => {
        return await getCachedOrFetch(
          this.cacheService,
          this.metricsService,
          this.logger,
          `conversation:${conversationId}:members`,
          () =>
            this.conversationMemberRepository.findByConversationId(
              conversationId,
            ),
        );
      },
    );
  }

  async sendMessage(
    conversationId: string,
    senderId: string,
    contentType: MessageType,
    contentRef?: string,
    metadata?: Record<string, any>,
    isEncrypted?: boolean,
    encryptionKeyId?: string,
    encryptedContent?: string,
  ): Promise<Message> {
    // Check if user is member of conversation
    const member =
      await this.conversationMemberRepository.findByConversationIdAndUserId(
        conversationId,
        senderId,
      );
    if (!member) {
      throw new Error("User is not a member of this conversation");
    }

    // Check if user is muted due to spam detection
    if (this.spamDetectionService.isUserMuted(senderId)) {
      const remainingTime =
        this.spamDetectionService.getRemainingMuteTime(senderId);
      throw new Error(
        `User is muted due to spam detection. Remaining mute time: ${Math.ceil(remainingTime / 1000)} seconds`,
      );
    }

    // Check for spam in the message content (if provided in metadata)
    let messageContent = "";
    if (metadata && metadata.content) {
      messageContent = metadata.content;
    }

    // Validate file attachments if present
    if (contentType === MessageType.FILE || contentType === MessageType.IMAGE || 
        contentType === MessageType.VIDEO || contentType === MessageType.AUDIO) {
      
      // Extract file metadata if available
      if (metadata && metadata.file) {
        const { mimeType, size } = metadata.file;
        
        if (mimeType && size) {
          const validationResult = FileValidationUtil.validateFile(mimeType, size);
          
          if (!validationResult.isValid) {
            throw new Error(`File validation failed: ${validationResult.error}`);
          }
        }
      }
    }

    const spamResult = await this.spamDetectionService.detectSpam(
      senderId,
      messageContent,
      conversationId,
    );
    if (spamResult.isSpam) {
      // Increment spam counter metric
      incrementCounter(this.metricsService, "spam.messages.blocked", 1);

      throw new Error(
        `Message blocked due to spam detection: ${spamResult.reasons.join(", ")}`,
      );
    }

    // Check if conversation has E2EE enabled
    const conversation =
      await this.conversationRepository.findById(conversationId);
    const e2eeEnabled = conversation?.e2eeEnabled || false;

    // Create message
    const message = await this.messageRepository.create({
      conversationId,
      senderId,
      contentType,
      contentRef,
      metadata: metadata || {},
      isEncrypted,
      encryptionKeyId,
      encryptedContent,
      expiresAt: undefined,
    });

    // Update conversation last activity timestamp
    if (conversation) {
      await this.conversationRepository.update(conversationId, {
        updatedAt: new Date(),
      });
    }

    // Publish event
    await publishEvent(
      this.eventBus,
      this.logger,
      "message.sent",
      {
        messageId: message.id,
        conversationId,
        senderId,
        contentType,
      },
      senderId,
    );

    // Invalidate cache
    if (this.cacheService) {
      await this.cacheService.delete(`conversation:${conversationId}:messages`);
      await this.cacheService.delete(`conversation:${conversationId}:members`);
    }

    // Send real-time notification if WebSocket server is available
    if (this.webSocketServer) {
      this.webSocketServer.broadcastMessageToConversation(
        conversationId,
        message,
      );
    }

    // Send offline notifications
    await this.sendOfflineNotifications(message, conversationId);

    // Increment message counter metric
    incrementCounter(this.metricsService, "messages.sent", 1);

    return message;
  }

  async getMessages(
    conversationId: string,
    limit?: number,
    offset?: number,
  ): Promise<Message[]> {
    return await withLatencyTracking(
      this.metricsService,
      this.logger,
      "getMessages",
      async () => {
        return await getCachedOrFetch(
          this.cacheService,
          this.metricsService,
          this.logger,
          `conversation:${conversationId}:messages:${limit || 50}:${offset || 0}`,
          () =>
            this.messageRepository.findByConversationId(
              conversationId,
              limit,
              offset,
            ),
        );
      },
    );
  }

  async searchMessages(
    query: string,
    limit?: number,
    offset?: number,
  ): Promise<Message[]> {
    return await withLatencyTracking(
      this.metricsService,
      this.logger,
      "searchMessages",
      async () => {
        // Note: This implementation assumes the messageRepository has a searchMessages method
        // In a real implementation, this might involve more complex search logic
        return await this.messageRepository.searchMessages(query, limit, offset);
      },
    );
  }

  async deleteMessage(messageId: string): Promise<void> {
    const message = await this.messageRepository.findById(messageId);
    if (!message) {
      throw new Error("Message not found");
    }

    await this.messageRepository.softDelete(messageId);

    // Publish event
    await publishEvent(this.eventBus, this.logger, "message.deleted", {
      messageId,
      conversationId: message.conversationId,
      senderId: message.senderId,
    });

    // Invalidate cache
    if (this.cacheService) {
      await this.cacheService.delete(
        `conversation:${message.conversationId}:messages`,
      );
    }
  }

  async updateMessageStatus(
    messageId: string,
    userId: string,
    status: MessageStatusType,
  ): Promise<MessageStatus> {
    // Check if a status already exists for this message and user
    const existingStatus =
      await this.messageStatusRepository.findByMessageIdAndUserId(
        messageId,
        userId,
      );

    let messageStatus: MessageStatus;

    if (existingStatus) {
      // Update existing status
      messageStatus = await this.messageStatusRepository.update(existingStatus.id, {
        status,
      });
    } else {
      // Create new status
      messageStatus = await this.messageStatusRepository.create({
        messageId,
        userId,
        status,
      });
    }

    // Publish event
    await publishEvent(
      this.eventBus,
      this.logger,
      "message.status.updated",
      {
        messageId,
        userId,
        status,
      },
      userId,
    );

    return messageStatus;
  }

  async getMessageStatus(
    messageId: string,
    userId: string,
  ): Promise<MessageStatus | null> {
    return await this.messageStatusRepository.findByMessageIdAndUserId(
      messageId,
      userId,
    );
  }

  async sendEphemeralMessage(
    conversationId: string,
    senderId: string,
    contentType: MessageType,
    ttlSeconds: number,
    contentRef?: string,
    metadata?: Record<string, any>,
    isEncrypted?: boolean,
    encryptionKeyId?: string,
    encryptedContent?: string,
  ): Promise<Message> {
    // Use the ephemeral message service to send the message
    const message = await this.ephemeralMessageService.createEphemeralBlob(
      contentRef || "",
      "checksum", // In a real implementation, this would be a real checksum
      100, // In a real implementation, this would be the real size
      ttlSeconds,
    );

    // Create the actual message
    const actualMessage = await this.messageRepository.create({
      conversationId,
      senderId,
      contentType,
      contentRef,
      metadata: metadata || {},
      isEncrypted,
      encryptionKeyId,
      encryptedContent,
      expiresAt: new Date(Date.now() + ttlSeconds * 1000), // Set expiration time
    });

    // Publish event
    await publishEvent(
      this.eventBus,
      this.logger,
      "message.ephemeral.sent",
      {
        messageId: actualMessage.id,
        conversationId,
        senderId,
        contentType,
        ttlSeconds,
      },
      senderId,
    );

    // Send real-time notification if WebSocket server is available
    if (this.webSocketServer) {
      this.webSocketServer.broadcastMessageToConversation(
        conversationId,
        actualMessage,
      );
    }

    // Increment ephemeral message counter metric
    incrementCounter(this.metricsService, "messages.ephemeral.sent", 1);

    return actualMessage;
  }

  async expireMessagesSweep(): Promise<void> {
    // Delegate to ephemeral message service
    await this.ephemeralMessageService.cleanupExpiredMessages();

    // Increment sweep counter metric
    incrementCounter(this.metricsService, "messages.expiry.sweeps", 1);
  }

  async deleteUserData(userId: string): Promise<void> {
    // Delete user's messages
    await this.messageRepository.deleteByUserId(userId);

    // Delete user's conversation memberships
    await this.conversationMemberRepository.deleteByUserId(userId);

    // Publish event
    await publishEvent(
      this.eventBus,
      this.logger,
      "user.data.deleted",
      {
        userId,
      },
      userId,
    );
  }

  async exportUserData(userId: string): Promise<any> {
    // Get user's messages
    const messages = await this.messageRepository.exportByUserId(userId);

    // Get user's conversation memberships
    const memberships =
      await this.conversationMemberRepository.findByUserId(userId);

    // Publish event
    await publishEvent(
      this.eventBus,
      this.logger,
      "user.data.exported",
      {
        userId,
      },
      userId,
    );

    return {
      messages,
      conversationMemberships: memberships,
    };
  }

  async sendOfflineNotifications(
    message: Message,
    conversationId: string,
  ): Promise<void> {
    // Get conversation members
    const members =
      await this.conversationMemberRepository.findByConversationId(
        conversationId,
      );

    // Filter out the sender
    const recipients = members.filter(
      (member) => member.userId !== message.senderId,
    );

    // Send push notifications to offline recipients
    for (const recipient of recipients) {
      // Note: WebSocketServer doesn't have isUserOnline method, so we'll always send push notifications
      // In a real implementation, you would check if the user is online

      // Send push notification
      const payload: PushNotificationPayload = {
        title: "New Message",
        body: "You have a new message",
        data: {
          conversationId: conversationId,
          messageId: message.id,
        },
        userId: recipient.userId,
        conversationId: conversationId,
      };

      await this.notificationService.sendPushNotification(payload);
    }
  }

  async storeOfflineMessage(
    message: Message,
    userId: string,
    conversationId: string,
  ): Promise<void> {
    // In a real implementation, you would store the message in a queue or database
    // for offline delivery when the user comes online
    this.logger?.debug("Storing offline message", {
      message,
      userId,
      conversationId,
    });
  }
}
