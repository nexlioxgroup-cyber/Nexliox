import { MessageStatusRepository } from "../domain/repositories/MessageStatusRepository";
import { NotificationService } from "../application/services/NotificationService";
import { MessageStatusType } from "../domain/models/Message";
import { PostgreSQLOfflineMessageRepository } from "../infrastructure/repositories/PostgreSQLOfflineMessageRepository";
import { Pool } from "pg";

export class DeliveryReconciler {
  private intervalId: any = null;
  private offlineMessageRepository: PostgreSQLOfflineMessageRepository;

  constructor(
    private messageStatusRepository: MessageStatusRepository,
    private notificationService: NotificationService,
    dbPool: Pool,
  ) {
    this.offlineMessageRepository = new PostgreSQLOfflineMessageRepository(
      dbPool,
    );
  }

  /**
   * Start the delivery reconciler to periodically check for undelivered messages
   * @param intervalMs Interval in milliseconds (default: 300000ms = 5 minutes)
   */
  start(intervalMs: number = 300000): void {
    if (this.intervalId) {
      console.warn("Delivery Reconciler is already running");
      return;
    }

    console.log(`Starting Delivery Reconciler with interval ${intervalMs}ms`);

    this.intervalId = setInterval(async () => {
      try {
        await this.reconcileDeliveries();
      } catch (error) {
        console.error("Error during delivery reconciliation", error);
      }
    }, intervalMs);
  }

  /**
   * Stop the delivery reconciler
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log("Delivery Reconciler stopped");
    }
  }

  /**
   * Reconcile undelivered messages
   */
  private async reconcileDeliveries(): Promise<void> {
    console.debug("Running delivery reconciliation");

    try {
      // 1. Query database for messages with 'sent' status but not 'delivered'
      const undeliveredMessages =
        await this.messageStatusRepository.findUndeliveredMessages(100);

      if (undeliveredMessages.length === 0) {
        console.debug("No undelivered messages to reconcile");
        return;
      }

      console.debug(
        `Found ${undeliveredMessages.length} undelivered messages to reconcile`,
      );

      // 2. Check delivery status with recipients and update message status
      for (const { messageId, userId } of undeliveredMessages) {
        try {
          // Attempt to send push notification
          // We do NOT update the status to DELIVERED here because that confirms receipt by the client app.
          // We only notify the user that they have a message.

          const sent = await this.notificationService.sendPushNotification({
            userId,
            title: "New Message",
            body: "You have a new message",
            data: { messageId },
            conversationId: "unknown", // We don't have conversation ID in this context, would need a join in repo
          });

          if (sent) {
            console.debug(
              `Sent push notification for message ${messageId} to user ${userId}`,
            );
          } else {
            console.debug(
              `Could not send push notification for message ${messageId} to user ${userId} (no tokens or error)`,
            );
          }
        } catch (error) {
          console.error(
            `Error processing delivery for message ${messageId} to user ${userId}:`,
            error,
          );
        }
      }

      console.debug("Delivery reconciliation completed");
    } catch (error) {
      console.error("Error during delivery reconciliation", error);
      throw error;
    }
  }
}
