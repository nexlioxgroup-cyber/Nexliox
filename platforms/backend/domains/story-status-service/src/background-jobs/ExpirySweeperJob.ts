import { StoryService } from '../application/services/StoryService';
import { DraftService } from '../application/services/DraftService';
import logger from '../infrastructure/observability/logging';

export class ExpirySweeperJob {
  private readonly storyService: StoryService;
  private readonly draftService: DraftService;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(storyService: StoryService, draftService: DraftService) {
    this.storyService = storyService;
    this.draftService = draftService;
  }

  /**
   * Start cleaning up expired stories and drafts
   * @param intervalMs Cleanup interval in milliseconds (default: 300000ms = 5 minutes)
   */
  start(intervalMs: number = 300000): void {
    if (this.cleanupInterval) {
      logger.warn('Expiry Sweeper Job is already running');
      return;
    }

    logger.info(`Starting Expiry Sweeper Job with interval ${intervalMs}ms`);
    
    this.cleanupInterval = setInterval(async () => {
      try {
        await this.cleanupExpiredItems();
      } catch (error) {
        logger.error('Error cleaning up expired items', error);
      }
    }, intervalMs);
  }

  /**
   * Stop cleaning up expired items
   */
  stop(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      logger.info('Expiry Sweeper Job stopped');
    }
  }

  /**
   * Clean up expired stories and drafts
   */
  private async cleanupExpiredItems(): Promise<void> {
    logger.debug('Cleaning up expired stories and drafts');
    
    try {
      // Clean up expired stories
      const expiredStoriesCount = await this.storyService.cleanupExpiredStories();
      
      // Clean up expired drafts
      const expiredDraftsCount = await this.draftService.cleanupExpiredDrafts();
      
      logger.info(`Expiry cleanup completed: ${expiredStoriesCount} stories and ${expiredDraftsCount} drafts deleted`);
    } catch (error) {
      logger.error('Error during expiry cleanup', error);
      throw error;
    }
  }
}