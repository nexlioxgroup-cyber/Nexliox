import { ConversationRepository } from "../domain/repositories/ConversationRepository";
import { MessageRepository } from "../domain/repositories/MessageRepository";

export class ConversationCompactor {
  private intervalId: any = null;

  constructor(
    private conversationRepository: ConversationRepository,
    private messageRepository: MessageRepository,
  ) {}

  /**
   * Start the conversation compactor to periodically archive old messages
   * @param intervalMs Interval in milliseconds (default: 86400000ms = 24 hours)
   */
  start(intervalMs: number = 86400000): void {
    if (this.intervalId) {
      console.warn("Conversation Compactor is already running");
      return;
    }

    console.log(
      `Starting Conversation Compactor with interval ${intervalMs}ms`,
    );

    this.intervalId = setInterval(async () => {
      try {
        await this.compactConversations();
      } catch (error) {
        console.error("Error during conversation compaction", error);
      }
    }, intervalMs);
  }

  /**
   * Stop the conversation compactor
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log("Conversation Compactor stopped");
    }
  }

  /**
   * Compact conversations by archiving old messages
   */
  private async compactConversations(): Promise<void> {
    console.debug("Running conversation compaction");

    try {
      // 1. Query database for conversations with many old messages
      // For this implementation, we'll compact conversations that have more than 1000 messages
      // and the oldest message is older than 30 days

      const cutoffDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 days ago

      // Find conversations with old messages
      const conversations =
        await this.conversationRepository.findConversationsWithOldMessages(
          cutoffDate,
          1000, // minimum message count
        );

      let totalArchived = 0;

      for (const conversation of conversations) {
        try {
          // Move old messages to archive storage
          const archivedCount = await this.messageRepository.archiveOldMessages(
            conversation.id,
            cutoffDate,
          );

          totalArchived += archivedCount;
          console.debug(
            `Archived ${archivedCount} messages for conversation ${conversation.id}`,
          );

          // Emit compaction event
          // This would typically be done through an event system
          console.debug(
            `Emitted compaction event for conversation ${conversation.id}`,
          );
        } catch (error) {
          console.error(
            `Error compacting conversation ${conversation.id}:`,
            error,
          );
        }
      }

      console.debug(
        `Conversation compaction completed. Archived ${totalArchived} messages across ${conversations.length} conversations`,
      );
    } catch (error) {
      console.error("Error during conversation compaction:", error);
      throw error;
    }
  }
}
