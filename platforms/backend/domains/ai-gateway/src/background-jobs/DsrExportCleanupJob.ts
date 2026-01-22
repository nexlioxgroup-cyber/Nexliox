import { DsrExportRequestRepository } from "../domain/repositories/DsrExportRequestRepository";
import * as fs from "fs";

export class DsrExportCleanupJob {
  private readonly exportRequestRepository: DsrExportRequestRepository;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(exportRequestRepository: DsrExportRequestRepository) {
    this.exportRequestRepository = exportRequestRepository;
  }

  /**
   * Start cleaning up expired export requests
   * @param intervalMs Cleanup interval in milliseconds (default: 3600000ms = 1 hour)
   */
  start(intervalMs: number = 3600000): void {
    if (this.cleanupInterval) {
      console.warn("DSR Export Cleanup Job is already running");
      return;
    }

    console.log(
      `Starting DSR Export Cleanup Job with interval ${intervalMs}ms`,
    );

    this.cleanupInterval = setInterval(async () => {
      try {
        await this.cleanupExpiredExports();
      } catch (error) {
        console.error("Error cleaning up expired exports", error);
      }
    }, intervalMs);
  }

  /**
   * Stop cleaning up expired export requests
   */
  stop(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      console.log("DSR Export Cleanup Job stopped");
    }
  }

  /**
   * Clean up expired export requests and their files
   */
  private async cleanupExpiredExports(): Promise<void> {
    console.debug("Cleaning up expired export requests");

    try {
      const deletedCount = await this.exportRequestRepository.deleteExpired();
      console.debug(
        `DSR export cleanup completed. Deleted ${deletedCount} expired export requests`,
      );
    } catch (error) {
      console.error("Error during DSR export cleanup", error);
      throw error;
    }
  }
}
