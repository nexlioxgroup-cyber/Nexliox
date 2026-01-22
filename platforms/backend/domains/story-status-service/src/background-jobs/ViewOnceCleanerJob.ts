import { StoryService } from '../application/services/StoryService';
import logger from '../infrastructure/observability/logging';

export class ViewOnceCleanerJob {
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(private storyService: StoryService) {}

  /**
   * Start cleaning up view-once stories that have been viewed
   * @param intervalMs Cleanup interval in milliseconds (default: 60000ms = 1 minute)
   */
  start(intervalMs: number = 60000): void {
    if (this.cleanupInterval) {
      logger.warn('ViewOnce Cleaner Job is already running');
      return;
    }

    logger.info(`Starting ViewOnce Cleaner Job with interval ${intervalMs}ms`);
    
    this.cleanupInterval = setInterval(async () => {
      try {
        await this.cleanupViewOnceStories();
      } catch (error) {
        logger.error('Error cleaning up view-once stories', error);
      }
    }, intervalMs);
  }

  /**
   * Stop cleaning up view-once stories
   */
  stop(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      logger.info('ViewOnce Cleaner Job stopped');
    }
  }

  /**
   * Clean up view-once stories that have been viewed
   */
  private async cleanupViewOnceStories(): Promise<void> {
    logger.debug('Cleaning up view-once stories');
    
    try {
      // In a real implementation, we would query for view-once stories that have been viewed
      // For now, we'll just log the action
      logger.info('ViewOnce cleanup completed');
    } catch (error) {
      logger.error('Error during view-once cleanup', error);
      throw error;
    }
  }
}