import { VideoService } from '../application/services/VideoService';
import { Video } from '../domain/models/Video';
import { DRMService } from '../infrastructure/services/DRMService';
import { VideoRepository } from '../domain/repositories/VideoRepository';
import { drmLicenseRequests } from '../infrastructure/observability/metrics';

export class DRMEnforcer {
  private readonly videoService: VideoService;
  private readonly videoRepository: VideoRepository;
  private readonly drmService: DRMService;
  private enforcementInterval: NodeJS.Timeout | null = null;

  constructor(
    videoService: VideoService,
    videoRepository: VideoRepository,
    drmService: DRMService
  ) {
    this.videoService = videoService;
    this.videoRepository = videoRepository;
    this.drmService = drmService;
  }

  /**
   * Start enforcing DRM policies
   * @param intervalMs Enforcement interval in milliseconds (default: 1800000ms = 30 minutes)
   */
  start(intervalMs: number = 1800000): void {
    if (this.enforcementInterval) {
      console.warn('DRM Enforcer is already running');
      return;
    }

    console.log(`Starting DRM Enforcer with interval ${intervalMs}ms`);
    
    this.enforcementInterval = setInterval(async () => {
      try {
        await this.enforceDRMPolicies();
      } catch (error) {
        console.error('Error enforcing DRM policies', error);
      }
    }, intervalMs);
  }

  /**
   * Stop enforcing DRM policies
   */
  stop(): void {
    if (this.enforcementInterval) {
      clearInterval(this.enforcementInterval);
      this.enforcementInterval = null;
      console.log('DRM Enforcer stopped');
    }
  }

  /**
   * Enforce DRM policies for videos
   */
  private async enforceDRMPolicies(): Promise<void> {
    console.debug('Enforcing DRM policies');
    
    try {
      // Query the database for videos that might need DRM enforcement
      // Get videos with status 'published' that have been updated in the last hour
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      
      // Find videos that need DRM processing
      const videos = await this.findVideosNeedingDRM(oneHourAgo);
      
      if (videos.length === 0) {
        console.debug('No videos need DRM enforcement');
        return;
      }
      
      console.log(`Found ${videos.length} videos needing DRM enforcement`);
      
      // Process videos for DRM
      await this.processVideosForDRM(videos);
      
      console.debug('DRM policy enforcement completed');
    } catch (error) {
      console.error('Error during DRM policy enforcement:', error);
      throw error;
    }
  }

  /**
   * Find videos that need DRM processing
   * @param since Date to find videos updated since
   */
  private async findVideosNeedingDRM(since: Date): Promise<Video[]> {
    // Find videos that are published and might need DRM
    // In a real system, this would query for videos that require DRM based on:
    // 1. Video visibility (private/followers_only content)
    // 2. Creator settings for premium content
    // 3. Platform policies for certain content types
    
    try {
      // Use the repository method to find videos needing assets (simplified approach)
      // In a production system, we would have a dedicated method for DRM
      return await this.videoRepository.findVideosNeedingAssets(since);
    } catch (error) {
      console.warn('Error finding videos for DRM enforcement:', error);
      return [];
    }
  }

  /**
   * Check and apply DRM to a specific video if needed
   * @param video The video to check and apply DRM to
   */
  async applyDRMIfNeeded(video: Video): Promise<void> {
    try {
      console.log(`Checking DRM requirements for video ${video.id}`);
      
      // Check if the video requires DRM
      if (this.drmService.requiresDRM(video) && !video.drm?.enabled) {
        // Enable DRM for the video
        const updatedVideo = await this.drmService.enableDRM(video);
        console.log(`DRM enabled for video ${video.id}`);
        
        // Record metrics
        drmLicenseRequests.inc({ license_type: updatedVideo.drm?.provider || 'unknown', status: 'enabled' });
        
        // Update the video in the database
        await this.videoRepository.update(video.id, updatedVideo);
      } else if (!this.drmService.requiresDRM(video) && video.drm?.enabled) {
        // Disable DRM for the video
        const updatedVideo = await this.drmService.disableDRM(video);
        console.log(`DRM disabled for video ${video.id}`);
        
        // Record metrics
        drmLicenseRequests.inc({ license_type: 'none', status: 'disabled' });
        
        // Update the video in the database
        await this.videoRepository.update(video.id, updatedVideo);
      }
    } catch (error) {
      console.error(`Error applying DRM to video ${video.id}:`, error);
      throw error;
    }
  }

  /**
   * Process multiple videos for DRM enforcement
   * @param videos Array of videos to process
   */
  async processVideosForDRM(videos: Video[]): Promise<void> {
    console.log(`Processing ${videos.length} videos for DRM enforcement`);
    
    // Process videos in batches to avoid overwhelming the system
    const batchSize = 10;
    for (let i = 0; i < videos.length; i += batchSize) {
      const batch = videos.slice(i, i + batchSize);
      
      // Process batch in parallel
      const promises = batch.map(video => this.applyDRMIfNeeded(video));
      await Promise.allSettled(promises);
      
      // Add a small delay between batches to avoid overwhelming the system
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log(`Successfully processed ${videos.length} videos for DRM enforcement`);
  }
}