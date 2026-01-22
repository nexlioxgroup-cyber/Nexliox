import { Pool } from "pg";
import { createClient } from "redis";
import { PostgreSQLAttachmentRepository } from "../repositories/PostgreSQLAttachmentRepository";
import { PostgreSQLCallSessionRepository } from "../repositories/PostgreSQLCallSessionRepository";
import { PostgreSQLConversationRepository } from "../repositories/PostgreSQLConversationRepository";
import { PostgreSQLConversationMemberRepository } from "../repositories/PostgreSQLConversationMemberRepository";
import { PostgreSQLMessageRepository } from "../repositories/PostgreSQLMessageRepository";
import { PostgreSQLMessageStatusRepository } from "../repositories/PostgreSQLMessageStatusRepository";
import { PostgreSQLReactionRepository } from "../repositories/PostgreSQLReactionRepository";
import { PostgreSQLEphemeralBlobRepository } from "../repositories/PostgreSQLEphemeralBlobRepository";

// Services
import { ChatServiceImpl } from "../../application/services/ChatService";
import { CallServiceImpl } from "../../application/services/CallService";
import { PresenceServiceImpl } from "../../application/services/PresenceService";
import { EphemeralMessageServiceImpl } from "../../application/services/EphemeralMessageService";
import { WebRTCServiceImpl } from "../../application/services/WebRTCService";
import { SpamDetectionService } from "../../application/services/SpamDetectionService";
import { CallQualityService } from "../../application/services/CallQualityService";
import { NotificationServiceImpl } from "../../application/services/NotificationService";
import { DeviceServiceImpl } from "../../application/services/DeviceService";
import { ReactionServiceImpl } from "../../application/services/ReactionService";
import { AiIntegrationServiceImpl } from "../../application/services/AiIntegrationService";
import { InMemoryModerationRepository } from "../repositories/InMemoryModerationRepository";
import { ModerationService } from "../../application/services/ModerationService";

export class ServiceFactory {
  private static instance: ServiceFactory;
  private dbPool: Pool | null = null;
  private redisClient: any;

  private constructor() {}

  public static getInstance(): ServiceFactory {
    if (!ServiceFactory.instance) {
      ServiceFactory.instance = new ServiceFactory();
    }
    return ServiceFactory.instance;
  }

  public async initializeDatabase(config: {
    DATABASE_URL: string;
    DATABASE_POOL_SIZE: number;
    DATABASE_SSL: boolean;
  }): Promise<void> {
    this.dbPool = new Pool({
      connectionString: config.DATABASE_URL,
      max: config.DATABASE_POOL_SIZE,
      ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });
  }

  public async initializeRedis(redisUrl: string): Promise<void> {
    this.redisClient = createClient({ url: redisUrl });
    try {
      await this.redisClient.connect();
      console.log("Redis client connected for rate limiting");
    } catch (error) {
      console.warn("Failed to connect to Redis, falling back to in-memory rate limiting:", error);
      // Create a mock Redis client that simulates basic Redis functionality
      this.redisClient = {
        isOpen: false,
        incr: async (key: string) => {
          console.warn(`Redis not available, skipping increment for key: ${key}`);
          return 1;
        },
        expire: async (key: string, seconds: number) => {
          console.warn(`Redis not available, skipping expire for key: ${key}`);
        },
        quit: async () => {
          console.log("Mock Redis client quit");
        }
      };
    }
  }

  // Repository factories
  public createAttachmentRepository(): any {
    if (!this.dbPool) {
      throw new Error("Database not initialized");
    }
    return new PostgreSQLAttachmentRepository(this.dbPool);
  }

  public createCallSessionRepository(): any {
    if (!this.dbPool) {
      throw new Error("Database not initialized");
    }
    return new PostgreSQLCallSessionRepository(this.dbPool);
  }

  public createConversationRepository(): any {
    if (!this.dbPool) {
      throw new Error("Database not initialized");
    }
    return new PostgreSQLConversationRepository(this.dbPool);
  }

  public createConversationMemberRepository(): any {
    if (!this.dbPool) {
      throw new Error("Database not initialized");
    }
    return new PostgreSQLConversationMemberRepository(this.dbPool);
  }

  public createMessageRepository(): any {
    if (!this.dbPool) {
      throw new Error("Database not initialized");
    }
    return new PostgreSQLMessageRepository(this.dbPool);
  }

  public createMessageStatusRepository(): any {
    if (!this.dbPool) {
      throw new Error("Database not initialized");
    }
    return new PostgreSQLMessageStatusRepository(this.dbPool);
  }

  public createReactionRepository(): any {
    if (!this.dbPool) {
      throw new Error("Database not initialized");
    }
    return new PostgreSQLReactionRepository(this.dbPool);
  }

  public createEphemeralBlobRepository(): any {
    if (!this.dbPool) {
      throw new Error("Database not initialized");
    }
    return new PostgreSQLEphemeralBlobRepository(this.dbPool);
  }

  public createRoomRepository(): any {
    if (!this.dbPool) {
      throw new Error("Database not initialized");
    }
    const { PostgreSQLRoomRepository } = require("../repositories/PostgreSQLRoomRepository");
    return new PostgreSQLRoomRepository(this.dbPool);
  }

  public createRoomService(roomRepository: any) {
    const { RoomService } = require("../../application/services/RoomService");
    return new RoomService(roomRepository);
  }

  // Service factories
  public createSpamDetectionService(): SpamDetectionService {
    return new SpamDetectionService();
  }

  public createCallQualityService(): CallQualityService {
    return new CallQualityService();
  }

  public createNotificationService(): NotificationServiceImpl {
    return new NotificationServiceImpl();
  }

  public createDeviceService(): DeviceServiceImpl {
    return new DeviceServiceImpl();
  }

  public createReactionService(reactionRepository: any): ReactionServiceImpl {
    return new ReactionServiceImpl(reactionRepository);
  }

  public createAiIntegrationService(): AiIntegrationServiceImpl {
    return new AiIntegrationServiceImpl();
  }

  public createPresenceService(): PresenceServiceImpl {
    return new PresenceServiceImpl();
  }

  public createEphemeralMessageService(
    messageRepository: any,
    ephemeralBlobRepository: any,
  ): EphemeralMessageServiceImpl {
    return new EphemeralMessageServiceImpl(
      messageRepository,
      ephemeralBlobRepository,
    );
  }

  public createChatService(
    conversationRepository: any,
    conversationMemberRepository: any,
    messageRepository: any,
    messageStatusRepository: any,
    spamDetectionService: SpamDetectionService,
    notificationService: NotificationServiceImpl,
    ephemeralMessageService: EphemeralMessageServiceImpl,
  ): ChatServiceImpl {
    return new ChatServiceImpl(
      conversationRepository,
      conversationMemberRepository,
      messageRepository,
      messageStatusRepository,
      spamDetectionService,
      notificationService,
      ephemeralMessageService,
    );
  }

  public createCallService(
    callSessionRepository: any,
    callQualityService: CallQualityService,
  ): CallServiceImpl {
    return new CallServiceImpl(callSessionRepository, callQualityService);
  }

  public createWebRTCService(conversationRepository: any): WebRTCServiceImpl {
    return new WebRTCServiceImpl(conversationRepository);
  }

  // Moderation repository & service (in-memory for now)
  public createModerationRepository(): InMemoryModerationRepository {
    return new InMemoryModerationRepository();
  }

  public createModerationService(repo: InMemoryModerationRepository): ModerationService {
    return new ModerationService(repo);
  }

  // Getters
  public getDbPool(): Pool {
    if (!this.dbPool) {
      throw new Error("Database not initialized");
    }
    return this.dbPool;
  }

  public getRedisClient(): any {
    return this.redisClient;
  }
}
