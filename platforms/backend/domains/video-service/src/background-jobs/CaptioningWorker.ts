import { VideoService } from '../application/services/VideoService';
import { VideoRepository } from '../domain/repositories/VideoRepository';
import { Video } from '../domain/models/Video';

export class CaptioningWorker {
  private readonly videoService: VideoService;
  private readonly videoRepository: VideoRepository;
  private workerInterval: NodeJS.Timeout | null = null;

  constructor(videoService: VideoService, videoRepository: VideoRepository) {
    this.videoService = videoService;
    this.videoRepository = videoRepository;
  }

  /**
   * Start processing captioning requests via AI Gateway
   * @param intervalMs Worker interval in milliseconds (default: 120000ms = 2 minutes)
   */
  start(intervalMs: number = 120000): void {
    if (this.workerInterval) {
      console.warn('Captioning Worker is already running');
      return;
    }

    console.log(`Starting Captioning Worker with interval ${intervalMs}ms`);
    
    this.workerInterval = setInterval(async () => {
      try {
        await this.processCaptioningRequests();
      } catch (error) {
        console.error('Error processing captioning requests', error);
      }
    }, intervalMs);
  }

  /**
   * Stop processing captioning requests
   */
  stop(): void {
    if (this.workerInterval) {
      clearInterval(this.workerInterval);
      this.workerInterval = null;
      console.log('Captioning Worker stopped');
    }
  }

  /**
   * Process captioning requests by sending them to the AI Gateway
   */
  private async processCaptioningRequests(): Promise<void> {
    console.debug('Processing captioning requests');
    
    try {
      // Find videos that need captioning
      // Look for videos that are published but don't have captions yet
      const videos = await this.findVideosNeedingCaptioning();
      
      if (videos.length === 0) {
        console.debug('No videos need captioning');
        return;
      }
      
      console.log(`Found ${videos.length} videos needing captioning`);
      
      // Process videos in batches to avoid overwhelming the system
      const batchSize = 3;
      for (let i = 0; i < videos.length; i += batchSize) {
        const batch = videos.slice(i, i + batchSize);
        
        // Process batch in parallel
        const captioningPromises = batch.map(video => this.processVideoCaptioning(video));
        
        // Wait for all captioning to complete
        await Promise.allSettled(captioningPromises);
        
        // Add a small delay between batches to avoid overwhelming the system
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      console.log(`Successfully processed captioning for ${videos.length} videos`);
    } catch (error) {
      console.error('Error processing captioning requests:', error);
      throw error;
    }
  }

  /**
   * Find videos that need captioning
   */
  private async findVideosNeedingCaptioning(): Promise<Video[]> {
    try {
      // Use the repository method to find videos needing captioning
      // This is a more reliable approach than direct SQL queries
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      
      const videos = await this.videoRepository.findVideosNeedingCaptioning(oneHourAgo);
      console.log(`Found ${videos.length} videos needing captioning`);
      return videos;
    } catch (error) {
      console.error('Error finding videos for captioning:', error);
      return [];
    }
  }

  /**
   * Process captioning for a single video
   * @param video The video to process
   */
  private async processVideoCaptioning(video: Video): Promise<void> {
    try {
      console.log(`Processing captioning for video ${video.id}`);
      
      // Request captions for the video
      const result = await this.videoService.requestCaptions(video.id);
      
      console.log(`Captioning request for video ${video.id} completed with status: ${result.status}`);
      
      // If the captioning failed, log additional information
      if (result.status === 'failed') {
        console.warn(`Captioning failed for video ${video.id}`);
      }
    } catch (error) {
      console.error(`Error processing captioning for video ${video.id}:`, error);
      // Don't throw the error to prevent stopping the entire batch
      // Just log it and continue processing other videos
    }
  }
}