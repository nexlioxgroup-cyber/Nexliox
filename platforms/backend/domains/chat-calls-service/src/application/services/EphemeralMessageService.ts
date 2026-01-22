import { Message } from "../../domain/models/Message";
import { MessageRepository } from "../../domain/repositories/MessageRepository";
import { EphemeralBlob } from "../../domain/models/EphemeralBlob";
import { EphemeralBlobRepository } from "../../domain/repositories/EphemeralBlobRepository";

export interface EphemeralMessageService {
  cleanupExpiredMessages(): Promise<void>;
  cleanupExpiredBlobs(): Promise<void>;
  getExpiredMessages(limit?: number): Promise<Message[]>;
  getExpiredBlobs(limit?: number): Promise<EphemeralBlob[]>;

  // Methods for ephemeral blob management
  createEphemeralBlob(
    storageRef: string,
    checksum: string,
    size: number,
    ttlSeconds: number,
  ): Promise<EphemeralBlob>;
  getEphemeralBlobById(id: string): Promise<EphemeralBlob | null>;
  deleteExpiredBlobs(): Promise<number>;

  // Method to validate TTL values
  validateTtl(ttlSeconds: number): boolean;
  getDefaultTtl(): number;

  // Event publishing
  setEventBus(eventBus: any): void;
}

export class EphemeralMessageServiceImpl implements EphemeralMessageService {
  // Allowed TTL values in seconds
  private readonly ALLOWED_TTLS = [
    0, // 0 = persist (default)
    3600, // 1 hour
    86400, // 24 hours
    604800, // 7 days
    2592000, // 30 days
  ];

  private eventBus: any | null = null;

  constructor(
    private messageRepository: MessageRepository,
    private ephemeralBlobRepository: EphemeralBlobRepository,
  ) {}

  setEventBus(eventBus: any): void {
    this.eventBus = eventBus;
  }

  private async publishEvent(
    eventType: string,
    payload: any,
    userId?: string,
  ): Promise<void> {
    if (this.eventBus) {
      try {
        const event = {
          id: require("crypto").randomUUID(),
          type: eventType,
          payload,
          timestamp: new Date(),
          userId,
        };

        // If eventBus has a publish method, use it
        if (typeof this.eventBus.publish === "function") {
          await this.eventBus.publish("chat-events", event);
        } else {
          // Fallback to console logging
          console.log(`Event: ${eventType}`, JSON.stringify(event));
        }
      } catch (error) {
        console.error(`Failed to publish event ${eventType}`, error);
      }
    } else {
      // Fallback to console logging when no event bus is configured
      console.log(
        `Event: ${eventType}`,
        JSON.stringify({ ...payload, userId }),
      );
    }
  }

  /**
   * Validate if a TTL value is allowed
   * @param ttlSeconds TTL in seconds
   * @returns true if TTL is valid, false otherwise
   */
  validateTtl(ttlSeconds: number): boolean {
    return this.ALLOWED_TTLS.includes(ttlSeconds);
  }

  /**
   * Get the default TTL value
   * @returns Default TTL in seconds (0 = persist)
   */
  getDefaultTtl(): number {
    return 0; // Default is to persist messages
  }

  /**
   * Clean up expired messages
   */
  async cleanupExpiredMessages(): Promise<void> {
    try {
      console.debug("Starting expired messages cleanup");

      // Get expired messages (messages with expiresAt in the past)
      const expiredMessages = await this.getExpiredMessages(100);

      if (expiredMessages.length === 0) {
        console.debug("No expired messages to clean up");
        return;
      }

      console.debug(
        `Found ${expiredMessages.length} expired messages to clean up`,
      );

      // Soft delete expired messages and publish events
      for (const message of expiredMessages) {
        await this.messageRepository.softDelete(message.id);
        console.debug(`Deleted expired message ${message.id}`);

        // Publish message.expired event
        await this.publishEvent(
          "message.expired",
          {
            messageId: message.id,
            conversationId: message.conversationId,
            senderId: message.senderId,
            timestamp: new Date(),
          },
          message.senderId,
        );
      }

      console.debug("Expired messages cleanup completed");
    } catch (error) {
      console.error("Error during expired messages cleanup:", error);
      throw error;
    }
  }

  /**
   * Clean up expired blobs
   */
  async cleanupExpiredBlobs(): Promise<void> {
    try {
      console.debug("Starting expired blobs cleanup");

      // This method now delegates to the ephemeral blob repository
      // First get the expired blobs for event publishing
      const expiredBlobs = await this.getExpiredBlobs(1000);
      const count = await this.ephemeralBlobRepository.deleteExpiredBlobs();

      console.debug(`Deleted ${count} expired blobs`);

      // Publish ephemeral.expired events
      for (const blob of expiredBlobs) {
        await this.publishEvent("ephemeral.expired", {
          blobId: blob.id,
          storageRef: blob.storageRef,
          timestamp: new Date(),
        });
      }
      console.debug("Expired blobs cleanup completed");
    } catch (error) {
      console.error("Error during expired blobs cleanup:", error);
      throw error;
    }
  }

  /**
   * Create an ephemeral blob
   * @param storageRef Reference to the blob storage
   * @param checksum Checksum of the blob
   * @param size Size of the blob in bytes
   * @param ttlSeconds Time to live in seconds
   * @returns Created ephemeral blob
   */
  async createEphemeralBlob(
    storageRef: string,
    checksum: string,
    size: number,
    ttlSeconds: number,
  ): Promise<EphemeralBlob> {
    // Validate TTL
    if (!this.validateTtl(ttlSeconds)) {
      throw new Error(
        `Invalid TTL value. Allowed values: 0 (persist), 3600 (1h), 86400 (24h), 604800 (7d), 2592000 (30d)`,
      );
    }

    return await this.ephemeralBlobRepository.create({
      storageRef,
      checksum,
      size,
      ttlSeconds,
    });
  }

  /**
   * Get an ephemeral blob by ID
   * @param id The blob ID
   * @returns The ephemeral blob or null if not found
   */
  async getEphemeralBlobById(id: string): Promise<EphemeralBlob | null> {
    return await this.ephemeralBlobRepository.findById(id);
  }

  /**
   * Delete expired blobs
   * @returns Number of deleted blobs
   */
  async deleteExpiredBlobs(): Promise<number> {
    return await this.ephemeralBlobRepository.deleteExpiredBlobs();
  }

  /**
   * Get expired messages
   * @param limit Maximum number of messages to return
   * @returns Array of expired messages
   */
  async getExpiredMessages(limit: number = 100): Promise<Message[]> {
    // Query the database for messages where expiresAt < NOW() and deleted_at IS NULL
    return await this.messageRepository.findExpiredMessages(limit);
  }

  async getExpiredBlobs(limit: number = 100): Promise<EphemeralBlob[]> {
    // Query the database for ephemeral blobs where expiresAt < NOW()
    return await this.ephemeralBlobRepository.findExpiredBlobs(limit);
  }
}
