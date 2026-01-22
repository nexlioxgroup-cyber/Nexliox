import { VideoService } from '../application/services/VideoService';
import { Video } from '../domain/models/Video';
import { FFmpegService } from '../infrastructure/services/FFmpegService';
import { StorageService } from '../infrastructure/services/StorageService';
import { VideoRepository } from '../domain/repositories/VideoRepository';
import { metricsRegister, thumbnailGenerationLatency, waveformGenerationLatency } from '../infrastructure/observability/metrics';

export class ThumbnailGenerator {
  private readonly videoService: VideoService;
  private readonly ffmpegService: FFmpegService;
  private readonly storageService: StorageService;
  private readonly videoRepository: VideoRepository;
  private generationInterval: NodeJS.Timeout | null = null;

  constructor(
    videoService: VideoService,
    ffmpegService: FFmpegService,
    storageService: StorageService,
    videoRepository: VideoRepository
  ) {
    this.videoService = videoService;
    this.ffmpegService = ffmpegService;
    this.storageService = storageService;
    this.videoRepository = videoRepository;
  }

  /**
   * Start generating thumbnails and waveforms
   * @param intervalMs Generation interval in milliseconds (default: 60000ms = 1 minute)
   */
  start(intervalMs: number = 60000): void {
    if (this.generationInterval) {
      console.warn('Thumbnail Generator is already running');
      return;
    }

    console.log(`Starting Thumbnail Generator with interval ${intervalMs}ms`);
    
    this.generationInterval = setInterval(async () => {
      try {
        await this.generateThumbnails();
      } catch (error) {
        console.error('Error generating thumbnails', error);
      }
    }, intervalMs);
  }

  /**
   * Stop generating thumbnails
   */
  stop(): void {
    if (this.generationInterval) {
      clearInterval(this.generationInterval);
      this.generationInterval = null;
      console.log('Thumbnail Generator stopped');
    }
  }

  /**
   * Generate thumbnails and waveforms for videos that need them
   */
  private async generateThumbnails(): Promise<void> {
    console.debug('Generating thumbnails and waveforms');
    
    try {
      // Query the database for videos that need thumbnails/waveforms
      // Get videos with status 'published' that have been updated in the last hour
      // This ensures we process videos that have just finished transcoding
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      
      // Find videos that need assets generated
      const videos = await this.videoRepository.findVideosNeedingAssets(oneHourAgo);
      
      if (videos.length === 0) {
        console.debug('No videos need thumbnail generation');
        return;
      }
      
      console.log(`Found ${videos.length} videos needing thumbnail generation`);
      
      // Generate assets for all videos
      await this.generateAssetsForVideos(videos);
      
      console.debug('Thumbnail generation completed');
    } catch (error) {
      console.error('Error during thumbnail generation:', error);
      throw error;
    }
  }

  /**
   * Generate thumbnails for a specific video
   * @param video The video to generate thumbnails for
   */
  async generateVideoThumbnails(video: Video): Promise<void> {
    const startTime = Date.now();
    
    try {
      console.log(`Generating thumbnails for video ${video.id}`);
      
      // Download the video file from storage
      const localVideoPath = await this.downloadVideo(video);
      
      // Generate multiple thumbnails at different timestamps
      const thumbnailPaths: string[] = [];
      const timestamps = ['00:00:01', '00:00:05', '00:00:10']; // Generate thumbnails at 1s, 5s, and 10s
      
      for (let i = 0; i < timestamps.length; i++) {
        const timestamp = timestamps[i];
        const localThumbnailPath = await this.ffmpegService.generateThumbnail(
          localVideoPath,
          this.storageService.generateTempFilePath(`thumbnail-${video.id}-${i}`),
          timestamp
        );
        thumbnailPaths.push(localThumbnailPath);
      }
      
      // Upload thumbnails to storage
      const thumbnailUrls: string[] = [];
      for (let i = 0; i < thumbnailPaths.length; i++) {
        const storagePath = `thumbnails/${video.id}_${i}.jpg`;
        await this.storageService.uploadFile(thumbnailPaths[i], storagePath);
        const downloadUrl = await this.storageService.getDownloadUrl(storagePath);
        thumbnailUrls.push(downloadUrl);
      }
      
      // Update the video record with thumbnail references
      // For now, we'll use the first thumbnail as the main thumbnail
      // In a real implementation, we might want to store all thumbnails or select the best one
      await this.videoRepository.update(video.id, {
        storageRefs: {
          ...video.storageRefs,
          thumbnail: thumbnailUrls[0],
          // Store all thumbnails in the transcoded object with a specific key pattern
          transcoded: {
            ...video.storageRefs.transcoded,
            thumbnails: JSON.stringify(thumbnailUrls)
          }
        },
        updatedAt: new Date()
      });
      
      // Record metrics
      const duration = (Date.now() - startTime) / 1000; // Convert to seconds
      thumbnailGenerationLatency.observe(duration);
      console.log(`Generated thumbnails for video ${video.id} in ${duration.toFixed(2)}s:`, thumbnailUrls);
    } catch (error) {
      console.error(`Error generating thumbnails for video ${video.id}:`, error);
      throw error;
    }
  }

  /**
   * Generate waveform for a specific video
   * @param video The video to generate waveform for
   */
  async generateVideoWaveform(video: Video): Promise<void> {
    const startTime = Date.now();
    
    try {
      console.log(`Generating waveform for video ${video.id}`);
      
      // Download the video file from storage
      const localVideoPath = await this.downloadVideo(video);
      
      // Generate waveform using FFmpeg
      const localWaveformPath = await this.ffmpegService.generateWaveform(
        localVideoPath,
        this.storageService.generateTempFilePath(`waveform-${video.id}`)
      );
      
      // Upload waveform to storage
      const storagePath = `waveforms/${video.id}.png`;
      await this.storageService.uploadFile(localWaveformPath, storagePath);
      const waveformUrl = await this.storageService.getDownloadUrl(storagePath);
      
      // Update the video record with waveform reference
      // We'll store waveform URL in the storageRefs transcoded object
      await this.videoRepository.update(video.id, {
        storageRefs: {
          ...video.storageRefs,
          transcoded: {
            ...video.storageRefs.transcoded,
            waveform: waveformUrl
          }
        },
        updatedAt: new Date()
      });
      
      // Record metrics
      const duration = (Date.now() - startTime) / 1000; // Convert to seconds
      waveformGenerationLatency.observe(duration);
      console.log(`Generated waveform for video ${video.id} in ${duration.toFixed(2)}s: ${waveformUrl}`);
    } catch (error) {
      console.error(`Error generating waveform for video ${video.id}:`, error);
      throw error;
    }
  }

  /**
   * Download a video from storage to local filesystem
   * @param video The video to download
   * @returns Local path to the downloaded video
   */
  private async downloadVideo(video: Video): Promise<string> {
    // Extract object name from storage URL
    // Assuming format: s3://video-storage/originals/{videoId}
    const objectName = video.storageRefs.original.replace('s3://video-storage/', '');
    const localPath = this.storageService.generateTempFilePath(`video-${video.id}`);
    await this.storageService.downloadFile(objectName, localPath);
    return localPath;
  }

  /**
   * Generate thumbnails and waveform for multiple videos
   * @param videos Array of videos to generate assets for
   */
  async generateAssetsForVideos(videos: Video[]): Promise<void> {
    console.log(`Generating assets for ${videos.length} videos`);
    
    // Process videos in batches to avoid overwhelming the system
    const batchSize = 5;
    for (let i = 0; i < videos.length; i += batchSize) {
      const batch = videos.slice(i, i + batchSize);
      
      // Process batch in parallel
      const thumbnailPromises = batch.map(video => this.generateVideoThumbnails(video));
      const waveformPromises = batch.map(video => this.generateVideoWaveform(video));
      
      // Wait for all thumbnail and waveform generation to complete
      await Promise.allSettled([...thumbnailPromises, ...waveformPromises]);
      
      // Add a small delay between batches to avoid overwhelming the system
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log(`Successfully generated assets for ${videos.length} videos`);
  }
}