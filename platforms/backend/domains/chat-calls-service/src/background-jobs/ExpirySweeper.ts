import { EphemeralMessageService } from "../application/services/EphemeralMessageService";

export class ExpirySweeper {
  private readonly ephemeralMessageService: EphemeralMessageService;
  private intervalId: any = null;

  constructor(ephemeralMessageService: EphemeralMessageService) {
    this.ephemeralMessageService = ephemeralMessageService;
  }

  /**
   * Start the expiry sweeper to periodically clean up expired messages and blobs
   * @param intervalMs Interval in milliseconds (default: 60000ms = 1 minute)
   */
  start(intervalMs: number = 60000): void {
    if (this.intervalId) {
      console.warn("Expiry Sweeper is already running");
      return;
    }

    console.log(`Starting Expiry Sweeper with interval ${intervalMs}ms`);

    this.intervalId = setInterval(async () => {
      try {
        await this.cleanupExpiredItems();
      } catch (error) {
        console.error("Error during expiry sweep", error);
      }
    }, intervalMs);
  }

  /**
   * Stop the expiry sweeper
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log("Expiry Sweeper stopped");
    }
  }

  /**
   * Clean up expired messages and blobs
   */
  private async cleanupExpiredItems(): Promise<void> {
    console.debug("Running expiry sweep");

    try {
      // Clean up expired messages
      await this.ephemeralMessageService.cleanupExpiredMessages();

      // Clean up expired blobs
      await this.ephemeralMessageService.cleanupExpiredBlobs();

      console.debug("Expiry sweep completed");
    } catch (error) {
      console.error("Error during expiry sweep", error);
      throw error;
    }
  }
}
