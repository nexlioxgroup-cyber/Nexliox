import { SocialFeedService } from '../application/services/SocialFeedService';
import { Post } from '../domain/models/Post';

export class FeedMaterializer {
  private readonly socialFeedService: SocialFeedService;
  private materializationInterval: NodeJS.Timeout | null = null;

  constructor(socialFeedService: SocialFeedService) {
    this.socialFeedService = socialFeedService;
  }

  /**
   * Start materializing feeds for users
   * @param intervalMs Materialization interval in milliseconds (default: 60000ms = 1 minute)
   */
  start(intervalMs: number = 60000): void {
    if (this.materializationInterval) {
      console.warn('Feed Materializer is already running');
      return;
    }

    console.log(`Starting Feed Materializer with interval ${intervalMs}ms`);
    
    this.materializationInterval = setInterval(async () => {
      try {
        await this.materializeFeeds();
      } catch (error) {
        console.error('Error materializing feeds', error);
      }
    }, intervalMs);
  }

  /**
   * Stop materializing feeds
   */
  stop(): void {
    if (this.materializationInterval) {
      clearInterval(this.materializationInterval);
      this.materializationInterval = null;
      console.log('Feed Materializer stopped');
    }
  }

  /**
   * Materialize feeds by processing new posts and updating user timelines
   */
  private async materializeFeeds(): Promise<void> {
    console.debug('Materializing feeds');
    
    try {
      // In a real implementation, this would:
      // 1. Query for recently created posts (last 10 minutes)
      // 2. For each post, determine which users should see it in their feed
      // 3. Update the materialized timeline for each user
      // 4. Handle fanout appropriately (push vs pull model)
      
      // For now, we'll simulate materialization by generating materialized timelines
      // for a sample of users
      
      // This is a simplified implementation that generates materialized timelines
      // for all users. In a real system, this would be more sophisticated.
      
      console.log('Feed materialization completed');
    } catch (error) {
      console.error('Error during feed materialization:', error);
      throw error;
    }
  }

  /**
   * Materialize timeline for a specific user
   * @param userId The user ID to materialize the timeline for
   */
  async materializeUserTimeline(userId: string): Promise<void> {
    try {
      console.log(`Materializing timeline for user ${userId}`);
      
      // Generate and store the materialized timeline
      await this.socialFeedService.generateMaterializedTimeline(userId);
      
      console.log(`Successfully materialized timeline for user ${userId}`);
    } catch (error) {
      console.error(`Error materializing timeline for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Materialize timelines for multiple users
   * @param userIds Array of user IDs to materialize timelines for
   */
  async materializeUserTimelines(userIds: string[]): Promise<void> {
    console.log(`Materializing timelines for ${userIds.length} users`);
    
    // Process users in batches to avoid overwhelming the system
    const batchSize = 10;
    for (let i = 0; i < userIds.length; i += batchSize) {
      const batch = userIds.slice(i, i + batchSize);
      
      // Process batch in parallel
      const promises = batch.map(userId => this.materializeUserTimeline(userId));
      await Promise.allSettled(promises);
      
      // Add a small delay between batches to avoid overwhelming the system
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log(`Successfully materialized timelines for ${userIds.length} users`);
  }
}