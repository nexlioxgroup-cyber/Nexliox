import { CallSessionRepository } from "../domain/repositories/CallSessionRepository";
import { StorageService } from "../application/services/StorageService";

export class CallRecordingProcessor {
  private intervalId: any = null;
  private readonly DEFAULT_RETENTION_DAYS = 30;

  constructor(
    private callSessionRepository: CallSessionRepository,
    private storageService: StorageService,
  ) {}

  /**
   * Start the call recording processor to periodically process call recordings
   * @param intervalMs Interval in milliseconds (default: 300000ms = 5 minutes)
   */
  start(intervalMs: number = 300000): void {
    if (this.intervalId) {
      console.warn("Call Recording Processor is already running");
      return;
    }

    console.log(
      `Starting Call Recording Processor with interval ${intervalMs}ms`,
    );

    this.intervalId = setInterval(async () => {
      try {
        await this.processCallRecordings();
        await this.enforceRecordingRetention();
      } catch (error) {
        console.error("Error during call recording processing", error);
      }
    }, intervalMs);
  }

  /**
   * Stop the call recording processor
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log("Call Recording Processor stopped");
    }
  }

  /**
   * Process call recordings that need to be uploaded and transcoded
   */
  private async processCallRecordings(): Promise<void> {
    console.debug("Running call recording processing");

    try {
      // 1. Query database for call sessions with recordings that need processing
      const unprocessedRecordings =
        await this.callSessionRepository.findCallSessionsWithUnprocessedRecordings();

      if (unprocessedRecordings.length === 0) {
        console.debug("No call recordings to process");
        return;
      }

      console.debug(
        `Found ${unprocessedRecordings.length} call recordings to process`,
      );

      for (const callSession of unprocessedRecordings) {
        try {
          if (!callSession.recordingRef) continue;

          // Process the recording
          const processedRecordingRef = await this.processRecording(
            callSession.recordingRef,
          );

          // Update call session with processed recording reference
          await this.callSessionRepository.update(callSession.id, {
            recordingRef: processedRecordingRef,
          });

          console.debug(
            `Processed recording for call session ${callSession.id}`,
          );

          // Emit event (simulated)
          console.debug(
            `Emitted call.recording.processed event for call session ${callSession.id}`,
          );
        } catch (error) {
          console.error(
            `Error processing recording for call session ${callSession.id}:`,
            error,
          );
        }
      }

      console.debug("Call recording processing completed");
    } catch (error) {
      console.error("Error during call recording processing:", error);
      throw error;
    }
  }

  /**
   * Enforce retention policy for call recordings
   */
  private async enforceRecordingRetention(): Promise<void> {
    console.debug("Running call recording retention enforcement");

    try {
      // Get retention policy from environment or use default
      const retentionDays = parseInt(
        process.env.CALL_RECORDING_RETENTION_DAYS ||
          this.DEFAULT_RETENTION_DAYS.toString(),
      );

      // Calculate cutoff date
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

      console.debug(
        `Enforcing call recording retention for recordings older than ${cutoffDate.toISOString()}`,
      );

      const expiredRecordings =
        await this.callSessionRepository.findCallSessionsWithExpiredRecordings(
          cutoffDate,
        );

      if (expiredRecordings.length === 0) {
        console.debug("No expired recordings found");
        return;
      }

      console.debug(
        `Found ${expiredRecordings.length} expired recordings to delete`,
      );

      for (const callSession of expiredRecordings) {
        try {
          if (!callSession.recordingRef) continue;

          // Delete recording from storage
          await this.deleteRecording(callSession.recordingRef);

          // Update call session to remove recording reference
          await this.callSessionRepository.update(callSession.id, {
            recordingRef: undefined, // Or mark as deleted/archived
          });

          console.debug(
            `Deleted expired recording for call session ${callSession.id}`,
          );

          // Emit event
          console.debug(
            `Emitted call.recording.deleted event for call session ${callSession.id}`,
          );
        } catch (error) {
          console.error(
            `Error deleting recording for call session ${callSession.id}:`,
            error,
          );
        }
      }

      console.debug("Call recording retention enforcement completed");
    } catch (error) {
      console.error(
        "Error during call recording retention enforcement:",
        error,
      );
      throw error;
    }
  }

  /**
   * Process a single recording (upload and transcode)
   * @param recordingRef Reference to the raw recording
   * @returns Reference to the processed recording
   */
  private async processRecording(recordingRef: string): Promise<string> {
    // In a real implementation, this would:
    // 1. Download the raw recording from temporary storage
    // 2. Upload to permanent storage
    // 3. Transcode to different formats/bitrates

    console.debug(`Processing recording from ${recordingRef}`);

    try {
      // Simulate downloading raw file
      const rawContent = await this.storageService.download(recordingRef);

      // Simulate transcoding (just using the same content)
      const processedContent = rawContent;

      // Upload processed file
      const processedPath = recordingRef
        .replace("raw", "processed")
        .replace("temp/", "recordings/");
      const publicUrl = await this.storageService.upload(
        processedPath,
        processedContent,
        "audio/mpeg",
      );

      // Delete raw file
      await this.storageService.delete(recordingRef);

      return publicUrl;
    } catch (error) {
      console.error(`Failed to process recording ${recordingRef}:`, error);
      throw error;
    }
  }

  /**
   * Delete a recording from storage
   * @param recordingRef Reference to the recording to delete
   */
  private async deleteRecording(recordingRef: string): Promise<void> {
    console.debug(`Deleting recording ${recordingRef}`);
    await this.storageService.delete(recordingRef);
  }
}
