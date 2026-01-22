import { VideoService } from '../application/services/VideoService';
import { ScheduledVideoRepository } from '../domain/repositories/ScheduledVideoRepository';
import { ScheduledVideo } from '../domain/models/ScheduledVideo';
import { VideoRepository } from '../domain/repositories/VideoRepository';
import { Video } from '../domain/models/Video';
import { withSpan, addSpanAttributes } from '../infrastructure/observability/tracing';
import { videoUploadsTotal } from '../infrastructure/observability/metrics';

export class ScheduledVideoExecutor {
  private readonly videoService: VideoService;
  private readonly scheduledVideoRepository: ScheduledVideoRepository;
  private readonly videoRepository: VideoRepository;
  private executionInterval: NodeJS.Timeout | null = null;

  constructor(
    videoService: VideoService,
    scheduledVideoRepository: ScheduledVideoRepository,
    videoRepository: VideoRepository
  ) {
    this.videoService = videoService;
    this.scheduledVideoRepository = scheduledVideoRepository;
    this.videoRepository = videoRepository;
  }

  /**
   * Start executing scheduled videos
   * @param intervalMs Execution interval in milliseconds (default: 60000ms = 1 minute)
   */
  start(intervalMs: number = 60000): void {
    if (this.executionInterval) {
      console.warn('Scheduled Video Executor is already running');
      return;
    }

    console.log(`Starting Scheduled Video Executor with interval ${intervalMs}ms`);
    
    this.executionInterval = setInterval(async () => {
      try {
        await this.executeScheduledVideos();
      } catch (error) {
        console.error('Error executing scheduled videos', error);
      }
    }, intervalMs);
  }

  /**
   * Stop executing scheduled videos
   */
  stop(): void {
    if (this.executionInterval) {
      clearInterval(this.executionInterval);
      this.executionInterval = null;
      console.log('Scheduled Video Executor stopped');
    }
  }

  /**
   * Execute scheduled videos that are due
   */
  private async executeScheduledVideos(): Promise<void> {
    return await withSpan('ScheduledVideoExecutor.executeScheduledVideos', async () => {
      console.debug('Executing scheduled videos');
      
      try {
        // Find scheduled videos that are due to be published
        const now = new Date();
        const scheduledVideos = await this.scheduledVideoRepository.findScheduledBefore(now);
        
        if (scheduledVideos.length === 0) {
          console.debug('No scheduled videos to execute');
          return;
        }
        
        console.log(`Found ${scheduledVideos.length} scheduled videos to execute`);
        
        // Record metrics
        videoUploadsTotal.inc({ status: 'scheduled', upload_method: 'executor' }, scheduledVideos.length);
        
        // Process each scheduled video
        for (const scheduledVideo of scheduledVideos) {
          try {
            await this.executeScheduledVideo(scheduledVideo);
          } catch (error) {
            console.error(`Error executing scheduled video ${scheduledVideo.id}:`, error);
          }
        }
        
        console.debug('Scheduled video execution completed');
      } catch (error) {
        console.error('Error during scheduled video execution:', error);
        throw error;
      }
    });
  }

  /**
   * Execute a single scheduled video
   * @param scheduledVideo The scheduled video to execute
   */
  private async executeScheduledVideo(scheduledVideo: ScheduledVideo): Promise<void> {
    return await withSpan('ScheduledVideoExecutor.executeScheduledVideo', async () => {
      addSpanAttributes({
        'scheduled_video.id': scheduledVideo.id,
        'scheduled_video.user_id': scheduledVideo.userId,
        'scheduled_video.title': scheduledVideo.title
      });
      
      try {
        console.log(`Executing scheduled video ${scheduledVideo.id}`);
        
        // Create a regular video record from the scheduled video
        // Copy all properties from the scheduled video to create a regular video
        const videoData: Video = {
          id: scheduledVideo.id,
          userId: scheduledVideo.userId,
          title: scheduledVideo.title,
          description: scheduledVideo.description,
          duration: scheduledVideo.duration,
          storageRefs: scheduledVideo.storageRefs,
          captionsRef: scheduledVideo.captionsRef,
          viewCounts: scheduledVideo.viewCounts,
          drm: scheduledVideo.drm,
          geoRestrictions: scheduledVideo.geoRestrictions,
          status: 'published', // Set status to published for the regular video
          visibility: scheduledVideo.visibility,
          createdAt: scheduledVideo.createdAt,
          updatedAt: new Date()
        };
        
        // Create the regular video record
        await this.videoRepository.create(videoData);
        
        // Update the scheduled video status to published
        const updatedScheduledVideo = await this.scheduledVideoRepository.update(scheduledVideo.id, {
          status: 'published',
          updatedAt: new Date()
        });
        
        // Record metrics
        videoUploadsTotal.inc({ status: 'published', upload_method: 'scheduled' });
        
        console.log(`Scheduled video ${scheduledVideo.id} published successfully`);
      } catch (error) {
        console.error(`Error executing scheduled video ${scheduledVideo.id}:`, error);
        throw error;
      }
    });
  }
}