import { CommunityService } from "../application/services/CommunityService";
import { LiveSessionJob } from "./LiveSessionJob";
import { SubscriptionJob } from "./SubscriptionJob";
import { VideoServiceClient } from "../infrastructure/services/VideoServiceClient";
import { logger } from "../utils/logger";
import { withSpan } from "../utils/tracing";

export class JobScheduler {
  private liveSessionJob: LiveSessionJob;
  private subscriptionJob: SubscriptionJob;
  private intervalId: NodeJS.Timeout | null = null;

  constructor(communityService: CommunityService) {
    this.liveSessionJob = new LiveSessionJob(communityService);
    this.subscriptionJob = new SubscriptionJob(communityService);
  }

  setVideoServiceClient(videoServiceClient: VideoServiceClient): void {
    this.liveSessionJob.setVideoServiceClient(videoServiceClient);
  }

  start() {
    // Run jobs immediately when starting
    this.runJobs();

    // Schedule jobs to run every 5 minutes
    this.intervalId = setInterval(
      () => {
        this.runJobs();
      },
      5 * 60 * 1000,
    ); // 5 minutes

    logger.info("Job scheduler started");
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      logger.info("Job scheduler stopped");
    }
  }

  private async runJobs() {
    return withSpan("JobScheduler.runJobs", async () => {
      try {
        logger.info("Running scheduled jobs");

        // Run all jobs concurrently
        await Promise.all([
          this.liveSessionJob.runLiveArchiveUploader(),
          this.liveSessionJob.runCommunityMetricSnapshot(),
          this.liveSessionJob.runAutoRefundProcessor(),
          this.liveSessionJob.runRecordingRetentionCleanup(),
          this.subscriptionJob.runSubscriptionGraceHandler(),
          this.subscriptionJob.runExpiredMembershipCleanup(),
        ]);

        logger.info("All scheduled jobs completed");
      } catch (error) {
        logger.error("Error running scheduled jobs", { error });
      }
    });
  }
}
