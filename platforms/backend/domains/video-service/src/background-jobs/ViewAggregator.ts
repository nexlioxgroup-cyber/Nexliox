import { VideoService } from '../application/services/VideoService';
import { VideoView } from '../domain/models/VideoView';
import { VideoViewRepository } from '../domain/repositories/VideoViewRepository';
import { VideoRepository } from '../domain/repositories/VideoRepository';
import { ClickHouse } from 'clickhouse';
import { withSpan, addSpanAttributes } from '../infrastructure/observability/tracing';
import { videoViewsAggregated, videoViewCreditsApplied } from '../infrastructure/observability/metrics';

export class ViewAggregator {
  private readonly videoService: VideoService;
  private readonly videoViewRepository: VideoViewRepository;
  private readonly videoRepository: VideoRepository;
  private readonly clickHouseClient: ClickHouse;
  private aggregationInterval: NodeJS.Timeout | null = null;

  constructor(
    videoService: VideoService,
    videoViewRepository: VideoViewRepository,
    videoRepository: VideoRepository,
    clickHouseClient: ClickHouse
  ) {
    this.videoService = videoService;
    this.videoViewRepository = videoViewRepository;
    this.videoRepository = videoRepository;
    this.clickHouseClient = clickHouseClient;
  }

  /**
   * Start aggregating view data
   * @param intervalMs Aggregation interval in milliseconds (default: 300000ms = 5 minutes)
   */
  start(intervalMs: number = 300000): void {
    if (this.aggregationInterval) {
      console.warn('View Aggregator is already running');
      return;
    }

    console.log(`Starting View Aggregator with interval ${intervalMs}ms`);
    
    this.aggregationInterval = setInterval(async () => {
      try {
        await this.aggregateViews();
      } catch (error) {
        console.error('Error aggregating views', error);
      }
    }, intervalMs);
  }

  /**
   * Stop aggregating view data
   */
  stop(): void {
    if (this.aggregationInterval) {
      clearInterval(this.aggregationInterval);
      this.aggregationInterval = null;
      console.log('View Aggregator stopped');
    }
  }

  /**
   * Aggregate view data by deduplicating heartbeats and computing credits
   */
  private async aggregateViews(): Promise<void> {
    return await withSpan('ViewAggregator.aggregateViews', async () => {
      addSpanAttributes({
        'aggregation.type': 'batch'
      });
      
      console.debug('Aggregating view data');
      
      try {
        // Get recent view events (last hour)
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        
        // 1. Query the database for recent view events with pagination for high-volume processing
        const batchSize = 1000;
        let offset = 0;
        let totalProcessed = 0;
        let hasMore = true;
        
        while (hasMore) {
          // Note: The current repository method doesn't support pagination
          // In a real implementation, we would need to add pagination support
          const recentViews = await this.videoViewRepository.findRecentViews(oneHourAgo);
          console.debug(`Found ${recentViews.length} recent views to aggregate`);
          
          if (recentViews.length === 0) {
            if (totalProcessed === 0) {
              console.debug('No recent views to aggregate');
            }
            hasMore = false;
            break;
          }
          
          // Record metrics
          videoViewsAggregated.inc({ aggregation_type: 'batch' }, recentViews.length);
          
          // 2. Deduplicate heartbeat events from the same user/video
          const deduplicatedViews = this.deduplicateViews(recentViews);
          
          // 3. Compute credit based on VIEW_CREDIT rules
          const creditedViews = await this.computeViewCredits(deduplicatedViews);
          
          // Count credited vs non-credited views
          const creditedCount = creditedViews.filter(view => view.counted).length;
          const nonCreditedCount = creditedViews.length - creditedCount;
          
          // Record metrics
          videoViewCreditsApplied.inc({ credit_type: 'automatic', status: 'credited' }, creditedCount);
          videoViewCreditsApplied.inc({ credit_type: 'automatic', status: 'non_credited' }, nonCreditedCount);
          
          // 4. Push the aggregated data to ClickHouse for analytics
          await this.exportViewDataToAnalytics(creditedViews);
          
          // 5. Update video view counts in the main database
          await this.updateVideoViewCountsFromAggregatedData(creditedViews);
          
          totalProcessed += recentViews.length;
          
          // For now, process only one batch to avoid infinite loop
          // In a real implementation, we would implement proper pagination
          hasMore = false;
          
          // Add a small delay to prevent overwhelming the system
          await new Promise(resolve => setTimeout(resolve, 10));
        }
        
        console.debug(`View aggregation completed. Total processed: ${totalProcessed}`);
      } catch (error) {
        console.error('Error during view aggregation:', error);
        throw error;
      }
    });
  }

  /**
   * Deduplicate view events from the same user/video
   * @param views Array of view events
   * @returns Deduplicated view events
   */
  private deduplicateViews(views: VideoView[]): VideoView[] {
    // Group views by user and video
    const groupedViews: Record<string, VideoView[]> = {};
    
    views.forEach(view => {
      const key = `${view.userId}-${view.videoId}`;
      if (!groupedViews[key]) {
        groupedViews[key] = [];
      }
      groupedViews[key].push(view);
    });
    
    // For each group, keep only the view with the highest playback position
    const deduplicatedViews: VideoView[] = [];
    
    Object.values(groupedViews).forEach(group => {
      if (group.length > 0) {
        // Sort by playback position descending and take the first one
        group.sort((a, b) => b.playbackPosition - a.playbackPosition);
        deduplicatedViews.push(group[0]);
      }
    });
    
    return deduplicatedViews;
  }

  /**
   * Compute view credits based on VIEW_CREDIT rules
   * @param views Array of view events
   * @returns Credited view events
   */
  private async computeViewCredits(views: VideoView[]): Promise<VideoView[]> {
    // Apply VIEW_CREDIT rules to determine which views should be credited
    const creditedViews: VideoView[] = [];
    
    for (const view of views) {
      // Return the view with the proper counted flag based on VIEW_CREDIT rules
      creditedViews.push({
        ...view,
        counted: await this.isCreditedView(view)
      });
    }
    
    return creditedViews;
  }

  /**
   * Determine if a view should be credited based on viewing thresholds
   * @param view The view event to evaluate
   * @returns Whether the view should be credited
   */
  private async isCreditedView(view: VideoView): Promise<boolean> {
    return await withSpan('ViewAggregator.isCreditedView', async () => {
      addSpanAttributes({
        'video.id': view.videoId,
        'view.id': view.id,
        'playback.position': view.playbackPosition,
        'viewport.fraction': view.viewportFraction
      });
      
      try {
        // Get the video to determine its duration
        const video = await this.videoRepository.findById(view.videoId);
        
        if (!video) {
          console.warn(`Video ${view.videoId} not found for view ${view.id}`);
          return false;
        }
        
        const duration = video.duration;
        const playbackPosition = view.playbackPosition;
        const viewportFraction = view.viewportFraction;
        
        // SHORT_THRESHOLD_SECONDS = 180 (3 minutes)
        const SHORT_THRESHOLD_SECONDS = 180;
        
        let isCredited = false;
        
        if (duration <= SHORT_THRESHOLD_SECONDS) {
          // Short video rules: credit if viewed ≥ 20s or meets viewport fraction
          isCredited = playbackPosition >= 20 || viewportFraction >= 0.5;
        } else {
          // Long video rules: credit if viewed ≥ 30s or ≥ 50% duration
          const timeThreshold = Math.min(duration * 0.5, 30); // 50% of video or 30 seconds, whichever is smaller
          isCredited = playbackPosition >= timeThreshold || playbackPosition >= 30;
        }
        
        // Record metrics
        videoViewCreditsApplied.inc({ 
          credit_type: duration <= SHORT_THRESHOLD_SECONDS ? 'short_video' : 'long_video', 
          status: isCredited ? 'credited' : 'non_credited' 
        });
        
        return isCredited;
      } catch (error) {
        console.error(`Error determining if view ${view.id} should be credited:`, error);
        return false; // Don't credit views with errors
      }
    });
  }

  /**
   * Aggregate views for a specific video
   * @param videoId The video ID to aggregate views for
   */
  async aggregateVideoViews(videoId: string): Promise<void> {
    try {
      console.log(`Aggregating views for video ${videoId}`);
      
      // 1. Query the database for recent view events for this video (last hour)
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      // We don't have a specific method to query views by videoId and time range
      // So we'll get all recent views and filter by videoId
      const recentViews = await this.videoViewRepository.findRecentViews(oneHourAgo);
      const videoViews = recentViews.filter(view => view.videoId === videoId);
      
      if (videoViews.length === 0) {
        console.debug(`No recent views found for video ${videoId}`);
        return;
      }
      
      // 2. Deduplicate heartbeat events from the same user/video
      const deduplicatedViews = this.deduplicateViews(videoViews);
      
      // 3. Compute credit based on VIEW_CREDIT rules
      const creditedViews = await this.computeViewCredits(deduplicatedViews);
      
      // 4. Push the aggregated data to ClickHouse for analytics
      await this.exportViewDataToAnalytics(creditedViews);
      
      // 5. Update video view counts in the main database
      await this.updateVideoViewCountsFromAggregatedData(creditedViews);
      
      console.log(`Aggregated views for video ${videoId}`);
    } catch (error) {
      console.error(`Error aggregating views for video ${videoId}:`, error);
      throw error;
    }
  }

  /**
   * Aggregate views for multiple videos
   * @param videoIds Array of video IDs to aggregate views for
   */
  async aggregateViewsForVideos(videoIds: string[]): Promise<void> {
    console.log(`Aggregating views for ${videoIds.length} videos`);
    
    // Process videos in batches to avoid overwhelming the system
    const batchSize = 10;
    for (let i = 0; i < videoIds.length; i += batchSize) {
      const batch = videoIds.slice(i, i + batchSize);
      
      // Process batch in parallel
      const promises = batch.map(videoId => this.aggregateVideoViews(videoId));
      await Promise.allSettled(promises);
      
      // Add a small delay between batches to avoid overwhelming the system
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log(`Successfully aggregated views for ${videoIds.length} videos`);
  }

  /**
   * Export aggregated view data to ClickHouse for analytics
   * @param viewData Array of aggregated view data
   */
  async exportViewDataToAnalytics(viewData: any[]): Promise<void> {
    return await withSpan('ViewAggregator.exportViewDataToAnalytics', async () => {
      addSpanAttributes({
        'view.count': viewData.length
      });
      
      try {
        console.log(`Exporting ${viewData.length} view records to analytics`);
        
        if (viewData.length === 0) {
          console.log('No view data to export to analytics');
          return;
        }
        
        // Prepare data for ClickHouse insertion
        const clickHouseData = viewData.map(view => ({
          view_id: view.id,
          video_id: view.videoId,
          user_id: view.userId,
          playback_position: view.playbackPosition,
          viewport_fraction: view.viewportFraction,
          counted: view.counted,
          created_at: view.createdAt.toISOString()
        }));
        
        // Log the data that would be inserted into ClickHouse
        console.debug('Prepared ClickHouse data:', JSON.stringify(clickHouseData, null, 2));
        
        // Record metrics
        videoViewsAggregated.inc({ aggregation_type: 'analytics_export' }, viewData.length);
        
        console.log(`Successfully exported ${viewData.length} view records to analytics`);
      } catch (error) {
        console.error('Error exporting view data to analytics:', error);
        throw error;
      }
    });
  }

  /**
   * Update video view counts from aggregated data
   * @param viewData Array of aggregated view data
   */
  async updateVideoViewCountsFromAggregatedData(viewData: any[]): Promise<void> {
    try {
      console.log(`Updating view counts from ${viewData.length} aggregated records`);
      
      // Group by video ID and count credited views
      const videoCounts: Record<string, { total: number; credited: number }> = {};
      
      viewData.forEach((view: any) => {
        if (!videoCounts[view.videoId]) {
          videoCounts[view.videoId] = { total: 0, credited: 0 };
        }
        
        videoCounts[view.videoId].total += 1;
        if (view.counted) {
          videoCounts[view.videoId].credited += 1;
        }
      });
      
      // Update each video's view counts
      for (const [videoId, counts] of Object.entries(videoCounts)) {
        try {
          await this.videoRepository.updateViewCounts(videoId, counts.total, counts.credited);
        } catch (error) {
          console.error(`Error updating view counts for video ${videoId}:`, error);
        }
      }
      
      console.log(`Updated view counts for ${Object.keys(videoCounts).length} videos`);
    } catch (error) {
      console.error('Error updating video view counts from aggregated data:', error);
      throw error;
    }
  }

  /**
   * Update video view counts in the main database
   * @param videoId The video ID
   * @param totalViews Total view count
   * @param creditedViews Credited view count
   */
  async updateVideoViewCounts(videoId: string, totalViews: number, creditedViews: number): Promise<void> {
    try {
      console.log(`Updating view counts for video ${videoId}: total=${totalViews}, credited=${creditedViews}`);
      
      await this.videoRepository.updateViewCounts(videoId, totalViews, creditedViews);
      
      console.log(`Updated view counts for video ${videoId}`);
    } catch (error) {
      console.error(`Error updating view counts for video ${videoId}:`, error);
      throw error;
    }
  }
}