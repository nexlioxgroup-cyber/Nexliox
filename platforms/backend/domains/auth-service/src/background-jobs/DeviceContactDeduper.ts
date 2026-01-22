import { AuthService } from "../application/services/AuthService";

export class DeviceContactDeduper {
  private readonly authService: AuthService;
  private deduplicationInterval: NodeJS.Timeout | null = null;

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  /**
   * Start deduplicating device contacts and building hashed indexes
   * @param intervalMs Deduplication interval in milliseconds (default: 1800000ms = 30 minutes)
   */
  start(intervalMs: number = 1800000): void {
    if (this.deduplicationInterval) {
      console.warn("Device Contact Deduper is already running");
      return;
    }

    console.log(
      `Starting Device Contact Deduper with interval ${intervalMs}ms`,
    );

    this.deduplicationInterval = setInterval(async () => {
      try {
        await this.deduplicateContacts();
      } catch (error) {
        console.error("Error deduplicating device contacts", error);
      }
    }, intervalMs);
  }

  /**
   * Stop deduplicating device contacts
   */
  stop(): void {
    if (this.deduplicationInterval) {
      clearInterval(this.deduplicationInterval);
      this.deduplicationInterval = null;
      console.log("Device Contact Deduper stopped");
    }
  }

  /**
   * Deduplicate device contacts and build hashed indexes
   */
  private async deduplicateContacts(): Promise<void> {
    console.debug("Deduplicating device contacts");

    try {
      // Find duplicate device contacts
      const duplicateContacts =
        await this.authService.findDuplicateDeviceContacts();

      if (duplicateContacts.length === 0) {
        console.debug("No duplicate device contacts found");
        return;
      }

      console.info(
        `Found ${duplicateContacts.length} duplicate device contacts`,
      );

      // Group duplicates by user ID to process them efficiently
      const duplicatesByUser: Record<string, any[]> = {};

      for (const contact of duplicateContacts) {
        if (!duplicatesByUser[contact.userId]) {
          duplicatesByUser[contact.userId] = [];
        }
        duplicatesByUser[contact.userId].push(contact);
      }

      // For each user, keep the most recent contact and mark older ones for deletion
      const contactsToRemove: string[] = [];

      for (const [userId, contacts] of Object.entries(duplicatesByUser)) {
        // Sort by creation date, oldest first
        contacts.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

        // Keep the most recent contact and mark the rest for deletion
        // We keep the last one (most recent) and remove all others
        for (let i = 0; i < contacts.length - 1; i++) {
          contactsToRemove.push(contacts[i].id);
        }

        console.debug(
          `User ${userId}: Keeping ${contacts[contacts.length - 1].id}, removing ${contacts.length - 1} duplicates`,
        );
      }

      if (contactsToRemove.length > 0) {
        // Remove duplicate contacts
        const removedCount =
          await this.authService.removeDuplicateDeviceContacts(
            contactsToRemove,
          );

        console.info(`Removed ${removedCount} duplicate device contacts`);

        // Publish deduplication completed event
        // Note: We would need to inject eventBus or similar to publish events from background jobs
        console.debug("Device contact deduplication completed");
      } else {
        console.debug("No duplicate device contacts to remove");
      }
    } catch (error) {
      console.error("Error deduplicating device contacts", error);
    }
  }
}
