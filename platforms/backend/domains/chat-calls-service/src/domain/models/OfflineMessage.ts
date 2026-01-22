export interface OfflineMessage {
  id: string;
  userId: string;
  conversationId: string;
  messageId: string;
  status: "pending" | "delivered" | "failed";
  retryCount: number;
  createdAt: Date;
  deliveredAt?: Date;
  lastAttemptAt?: Date;
}

export interface OfflineMessageRepository {
  // Create a new offline message record
  create(
    offlineMessage: Omit<
      OfflineMessage,
      "id" | "createdAt" | "retryCount" | "status"
    >,
  ): Promise<OfflineMessage>;

  // Find pending offline messages for a user
  findPendingByUserId(
    userId: string,
    limit?: number,
  ): Promise<OfflineMessage[]>;

  // Update offline message status
  updateStatus(
    id: string,
    status: "delivered" | "failed",
    deliveredAt?: Date,
  ): Promise<void>;

  // Increment retry count
  incrementRetryCount(id: string): Promise<void>;

  // Delete delivered offline messages older than a certain date
  deleteDeliveredOlderThan(date: Date): Promise<number>;
}
