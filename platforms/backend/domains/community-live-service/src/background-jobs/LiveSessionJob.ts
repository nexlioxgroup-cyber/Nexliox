import { CommunityService } from "../application/services/CommunityService";
import { logger } from "../utils/logger";
import { withSpan } from "../utils/tracing";
import { incrementSubscriptionPaymentSuccess } from "../presentation/middleware/metrics";
import { VideoServiceClient } from "../infrastructure/services/VideoServiceClient";

export class LiveSessionJob {
  private videoServiceClient: VideoServiceClient | null = null;

  constructor(private readonly communityService: CommunityService) {}

  setVideoServiceClient(videoServiceClient: VideoServiceClient): void {
    this.videoServiceClient = videoServiceClient;
  }

  async runLiveArchiveUploader() {
    return withSpan("runLiveArchiveUploader", async () => {
      try {
        logger.info("Running live archive uploader job");

        // Find ended live sessions that haven't been archived yet
        const endedSessions =
          await this.communityService.findEndedLiveSessionsWithoutRecording();

        // Process each ended session
        for (const session of endedSessions) {
          try {
            // In a real implementation, this would:
            // 1. Upload recordings to object storage (e.g., S3, MinIO)
            // 2. Generate a recording reference

            // For demonstration, we'll simulate the process
            const recordingRef = `s3://community-live-recordings/${session.id}.mp4`;

            // Update session record with recording reference
            await this.communityService.updateLiveSession(session.id, {
              recordingRef,
            });

            // Clean up temporary files (in a real implementation)
            logger.info(
              `Archived live session ${session.id} with recording reference ${recordingRef}`,
            );
          } catch (error) {
            logger.error(`Error archiving live session ${session.id}`, {
              error,
            });
          }
        }

        logger.info(
          `Live archive uploader job completed. Processed ${endedSessions.length} sessions.`,
        );
      } catch (error) {
        logger.error("Error in live archive uploader job", { error });
      }
    });
  }

  async runCommunityMetricSnapshot() {
    return withSpan("runCommunityMetricSnapshot", async () => {
      try {
        logger.info("Running community metric snapshot job");

        // Get live sessions from the last 24 hours
        const since = new Date();
        since.setDate(since.getDate() - 1);

        const recentSessions =
          await this.communityService.findLiveSessionsForMetrics(since);

        // Group sessions by community and calculate metrics
        const communityMetrics = new Map<
          string,
          { sessionCount: number; totalDuration: number }
        >();

        for (const session of recentSessions) {
          if (!communityMetrics.has(session.communityId)) {
            communityMetrics.set(session.communityId, {
              sessionCount: 0,
              totalDuration: 0,
            });
          }

          const metrics = communityMetrics.get(session.communityId)!;
          metrics.sessionCount += 1;

          // Calculate duration if both start and end times are available
          if (session.startedAt && session.endedAt) {
            const durationMs =
              session.endedAt.getTime() - session.startedAt.getTime();
            metrics.totalDuration += durationMs;
          }
        }

        // In a real implementation, we would:
        // 1. Store these metrics in a time-series database
        // 2. Update community rankings based on activity
        // 3. Generate reports

        // Log the metrics for now
        communityMetrics.forEach((metrics, communityId) => {
          logger.info(
            `Community ${communityId} metrics: ${metrics.sessionCount} sessions, ${metrics.totalDuration}ms total duration`,
          );
        });

        logger.info(
          `Community metric snapshot job completed. Processed ${recentSessions.length} sessions across ${communityMetrics.size} communities.`,
        );
      } catch (error) {
        logger.error("Error in community metric snapshot job", { error });
      }
    });
  }

  async runAutoRefundProcessor() {
    return withSpan("runAutoRefundProcessor", async () => {
      try {
        logger.info("Running auto-refund processor job");

        // Get live sessions from the last 24 hours that haven't been auto-refunded yet
        const since = new Date();
        since.setDate(since.getDate() - 1);

        const recentSessions =
          await this.communityService.findLiveSessionsForMetrics(since);

        // Process each session to check for auto-refund conditions
        for (const session of recentSessions) {
          try {
            // Skip if already auto-refunded
            if (session.autoRefunded) {
              continue;
            }

            // Check if session failed to start (no startedAt timestamp)
            if (!session.startedAt) {
              // Mark session as auto-refunded
              await this.communityService.updateLiveSession(session.id, {
                autoRefunded: true,
              });

              logger.info(
                `Auto-refunded live session ${session.id} (failed to start)`,
              );
            }
            // Check if session has both start and end times
            else if (session.startedAt && session.endedAt) {
              // Calculate duration in seconds
              const durationSeconds = Math.floor(
                (session.endedAt.getTime() - session.startedAt.getTime()) /
                  1000,
              );

              // Check if session is less than 2 minutes (120 seconds)
              if (durationSeconds < 120) {
                // Mark session as auto-refunded
                await this.communityService.updateLiveSession(session.id, {
                  autoRefunded: true,
                  durationSeconds,
                });

                logger.info(
                  `Auto-refunded live session ${session.id} (duration: ${durationSeconds} seconds)`,
                );
              } else {
                // Update duration even if not refunded
                await this.communityService.updateLiveSession(session.id, {
                  durationSeconds,
                });
              }
            }
          } catch (error) {
            logger.error(
              `Error processing auto-refund for live session ${session.id}`,
              { error },
            );
          }
        }

        logger.info(`Auto-refund processor job completed.`);
      } catch (error) {
        logger.error("Error in auto-refund processor job", { error });
      }
    });
  }

  async runRecordingRetentionCleanup() {
    return withSpan("runRecordingRetentionCleanup", async () => {
      try {
        logger.info("Running recording retention cleanup job");

        // Find live sessions with recordings that are older than 90 days
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

        // Find expired recordings
        const expiredRecordings =
          await this.communityService.findExpiredRecordings(ninetyDaysAgo);

        // Process each expired recording
        for (const session of expiredRecordings) {
          try {
            // Delete recordings from object storage
            if (this.videoServiceClient) {
              try {
                // Extract recording ID from recordingRef (assuming it's in format: s3://bucket/path/recording-id)
                const recordingId =
                  session.recordingRef?.split("/").pop() || session.id;
                await this.videoServiceClient.deleteRecording(recordingId);
                logger.info(
                  `Successfully deleted recording for session ${session.id}`,
                );
              } catch (deleteError) {
                logger.error(
                  `Error deleting recording for session ${session.id}`,
                  { error: deleteError },
                );
                // Continue with removing the reference even if deletion fails
              }
            } else {
              logger.warn(
                `Video service client not available, skipping recording deletion for session ${session.id}`,
              );
            }

            // Update session record to remove recording reference
            await this.communityService.updateLiveSession(session.id, {
              recordingRef: undefined,
            });

            logger.info(
              `Removed recording reference for expired session ${session.id}`,
            );
          } catch (error) {
            logger.error(
              `Error processing expired recording for session ${session.id}`,
              { error },
            );
          }
        }

        logger.info(
          `Recording retention cleanup job completed. Processed ${expiredRecordings.length} recordings.`,
        );
      } catch (error) {
        logger.error("Error in recording retention cleanup job", { error });
      }
    });
  }
}
