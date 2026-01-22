import { VideoService } from '../application/services/VideoService';
import { VideoRepository } from '../domain/repositories/VideoRepository';
import { Logger } from '../infrastructure/logging/Logger';

export class VideoExpiryJob {
  private videoService: VideoService;
  private videoRepository: VideoRepository;
  private intervalId: NodeJS.Timeout | null = null;

  constructor(videoService: VideoService, videoRepository: VideoRepository) {
    this.videoService = videoService;
    this.videoRepository = videoRepository;
  }

  /**
   * Start the video expiry job
   * @param intervalMs Interval in milliseconds (default: 3600000ms = 1 hour)
   */
  start(intervalMs: number = 3600000): void {
    if (this.intervalId) {
      Logger.warn('Video Expiry Job is already running');
      return;
    }

    Logger.info(`Starting Video Expiry Job with interval ${intervalMs}ms`);
    
    // Run immediately once, then start the interval
    this.processExpiredVideos().catch(error => {
      Logger.error('Error in initial Video Expiry Job run', error);
    });

    this.intervalId = setInterval(async () => {
      try {
        await this.processExpiredVideos();
      } catch (error) {
        Logger.error('Error in Video Expiry Job', error);
      }
    }, intervalMs);
  }

  /**
   * Stop the video expiry job
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      Logger.info('Video Expiry Job stopped');
    }
  }

  /**
   * Process expired videos - this method can be called manually or by the scheduled job
   */
  async processExpiredVideos(): Promise<void> {
    Logger.info('Starting video expiry processing');

    try {
      // In a real implementation, we would query for videos with expiry dates
      // Since the repository doesn't have a findAll method, we would need to implement
      // a method to find videos that are set to expire, or use a different approach
      
      // For now, we'll call the service method that handles this logic
      await this.videoService.processExpiredVideos();
      
      Logger.info('Video expiry processing completed');
    } catch (error) {
      Logger.error('Error processing expired videos', error);
      throw error;
    }
  }
}