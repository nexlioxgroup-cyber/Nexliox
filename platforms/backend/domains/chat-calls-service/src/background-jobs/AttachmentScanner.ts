import { AttachmentRepository } from "../domain/repositories/AttachmentRepository";
import { AttachmentScanStatus } from "../domain/models/Attachment";
import { AiIntegrationService } from "../application/services/AiIntegrationService";

export class AttachmentScanner {
  private intervalId: any = null;

  constructor(
    private attachmentRepository: AttachmentRepository,
    private aiIntegrationService: AiIntegrationService,
  ) {}

  /**
   * Start the attachment scanner to periodically scan attachments for malware
   * @param intervalMs Interval in milliseconds (default: 3600000ms = 1 hour)
   */
  start(intervalMs: number = 3600000): void {
    if (this.intervalId) {
      console.warn("Attachment Scanner is already running");
      return;
    }

    console.log(`Starting Attachment Scanner with interval ${intervalMs}ms`);

    this.intervalId = setInterval(async () => {
      try {
        await this.scanAttachments();
      } catch (error) {
        console.error("Error during attachment scan", error);
      }
    }, intervalMs);
  }

  /**
   * Stop the attachment scanner
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log("Attachment Scanner stopped");
    }
  }

  /**
   * Scan attachments for malware
   */
  private async scanAttachments(): Promise<void> {
    console.debug("Running attachment scan");

    try {
      // 1. Query database for unscanned attachments
      const attachments =
        await this.attachmentRepository.findUnscannedAttachments(50);

      if (attachments.length === 0) {
        console.debug("No attachments to scan");
        return;
      }

      console.debug(`Found ${attachments.length} attachments to scan`);

      // 2. For each attachment, scan with AI Gateway
      for (const attachment of attachments) {
        try {
          const scanStatus = await this.aiIntegrationService.scanAttachment(
            attachment.storageRef,
          );

          await this.attachmentRepository.updateScanStatus(
            attachment.id,
            scanStatus,
          );
          console.debug(
            `Attachment ${attachment.id} scanned with status: ${scanStatus}`,
          );

          // If attachment is infected, notify users
          if (scanStatus === AttachmentScanStatus.INFECTED) {
            await this.notifyUsersOfInfectedAttachment(attachment);
          }
        } catch (error) {
          console.error(`Error scanning attachment ${attachment.id}:`, error);
          // Mark as pending review if there's an error
          await this.attachmentRepository.updateScanStatus(
            attachment.id,
            AttachmentScanStatus.PENDING_REVIEW,
          );
        }
      }

      console.debug("Attachment scan completed");
    } catch (error) {
      console.error("Error during attachment scan:", error);
      throw error;
    }
  }

  /**
   * Notify users of an infected attachment
   */
  private async notifyUsersOfInfectedAttachment(
    attachment: any,
  ): Promise<void> {
    console.debug(`Notifying users of infected attachment ${attachment.id}`);
    // In a real implementation, this would:
    // - Find the message that contains this attachment
    // - Find the conversation members
    // - Send notifications to users
    // This requires access to MessageRepository and NotificationService, which we should inject if needed.
    // For now, we log it as a critical security event.
    console.error(
      `SECURITY ALERT: Infected attachment found: ${attachment.id} (${attachment.storageRef})`,
    );
  }
}
