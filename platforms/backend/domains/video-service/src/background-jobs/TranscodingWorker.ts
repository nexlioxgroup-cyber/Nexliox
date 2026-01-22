import { VideoService } from '../application/services/VideoService';
import { TranscodingJob } from '../domain/models/TranscodingJob';
import { FFmpegService } from '../infrastructure/services/FFmpegService';
import { StorageService } from '../infrastructure/services/StorageService';
import { TranscodingJobRepository } from '../domain/repositories/TranscodingJobRepository';
import { VideoRepository } from '../domain/repositories/VideoRepository';
import { Video } from '../domain/models/Video';
import { v4 as uuidv4 } from 'uuid';
import { metricsRegister, transcodingLatency, transcodingSuccessRate, transcodingJobsCompleted, transcodingJobsFailed } from '../infrastructure/observability/metrics';
import { AlertingService } from '../infrastructure/alerting/AlertingService';
import { withSpan, addSpanAttributes } from '../infrastructure/observability/tracing';
import { GPUDetectionService } from '../infrastructure/services/GPUDetectionService';

export class TranscodingWorker {
  private readonly videoService: VideoService;
  private readonly ffmpegService: FFmpegService;
  private readonly storageService: StorageService;
  private readonly transcodingJobRepository: TranscodingJobRepository;
  private readonly videoRepository: VideoRepository;
  private readonly alertingService: AlertingService;
  private processingInterval: NodeJS.Timeout | null = null;
  private workerId: string;
  private useGPU: boolean;

  constructor(
    videoService: VideoService,
    ffmpegService: FFmpegService,
    storageService: StorageService,
    transcodingJobRepository: TranscodingJobRepository,
    videoRepository: VideoRepository,
    useGPU: boolean = false,
    private gpuId?: number
  ) {
    this.videoService = videoService;
    this.ffmpegService = ffmpegService;
    this.storageService = storageService;
    this.transcodingJobRepository = transcodingJobRepository;
    this.videoRepository = videoRepository;
    this.alertingService = new AlertingService();
    this.workerId = `worker-${Math.random().toString(36).substr(2, 9)}`;
    this.useGPU = useGPU;
  }

  /**
   * Start processing transcoding jobs
   * @param intervalMs Processing interval in milliseconds (default: 5000ms = 5 seconds)
   */
  start(intervalMs: number = 5000): void {
    if (this.processingInterval) {
      console.warn('Transcoding Worker is already running');
      return;
    }

    console.log(`Starting Transcoding Worker ${this.workerId} with interval ${intervalMs}ms (GPU: ${this.useGPU})`);
        
        // Log GPU information if using GPU
        if (this.useGPU) {
          this.logGPUInfo();
        }
    
    this.processingInterval = setInterval(async () => {
      try {
        await this.processTranscodingJobs();
      } catch (error) {
        console.error(`Error processing transcoding jobs in worker ${this.workerId}:`, error);
      }
    }, intervalMs);
  }

  /**
   * Stop processing transcoding jobs
   */
  stop(): void {
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      this.processingInterval = null;
      console.log(`Transcoding Worker ${this.workerId} stopped`);
    }
  }

  /**
   * Log GPU information
   */
  private async logGPUInfo(): Promise<void> {
    try {
      const gpuAvailable = await GPUDetectionService.isNvidiaGPUAvailable();
      if (gpuAvailable) {
        const gpuInfo = await GPUDetectionService.getNvidiaGPUInfo();
        const nvencSupported = await GPUDetectionService.isFFmpegNVENCSupported();
        
        console.log(`GPU Available: ${gpuInfo?.name} (${gpuInfo?.count} GPUs, ${gpuInfo?.memory}MB memory)`);
        if (this.gpuId !== undefined) {
          console.log(`Assigned to GPU ${this.gpuId}`);
        }
        console.log(`NVENC Supported: ${nvencSupported}`);
      } else {
        console.log('No NVIDIA GPU available for transcoding');
      }
    } catch (error) {
      console.warn('Error checking GPU information:', error);
    }
  }

  /**
   * Process pending transcoding jobs
   */
  private async processTranscodingJobs(): Promise<void> {
    console.debug(`Worker ${this.workerId} checking for transcoding jobs`);
    
    try {
      // Get pending transcoding jobs (limit to 1 for simplicity)
      const pendingJobs = await this.getPendingJobs(1);
      
      if (pendingJobs.length === 0) {
        console.debug(`Worker ${this.workerId} found no pending transcoding jobs`);
        return;
      }
      
      // Process each job
      for (const job of pendingJobs) {
        await this.processJob(job);
      }
    } catch (error) {
      console.error(`Error during transcoding job processing in worker ${this.workerId}:`, error);
      throw error;
    }
  }

  /**
   * Get pending transcoding jobs
   * @param limit Maximum number of jobs to retrieve
   */
  private async getPendingJobs(limit: number): Promise<TranscodingJob[]> {
    try {
      // Query the database for pending jobs and assign them to this worker
      // This is a simplified implementation - in a real system you would need
      // proper locking mechanisms to prevent multiple workers from processing
      // the same job
      console.log(`Worker ${this.workerId} querying for pending transcoding jobs`);
      
      return await this.transcodingJobRepository.findPendingJobs(limit);
    } catch (error) {
      console.error(`Error getting pending jobs in worker ${this.workerId}:`, error);
      return [];
    }
  }

  /**
   * Process a single transcoding job
   * @param job The transcoding job to process
   */
  private async processJob(job: TranscodingJob): Promise<void> {
    return await withSpan('TranscodingWorker.processJob', async () => {
      addSpanAttributes({
        'worker.id': this.workerId,
        'job.id': job.id,
        'video.id': job.videoId,
        'profile': job.profile
      });
      
      console.log(`Worker ${this.workerId} processing job ${job.id} for video ${job.videoId}`);
      
      const startTime = Date.now();
      
      try {
        // Update job status to processing
        await this.updateJobStatus(job.id, 'processing');
        
        // Get the video associated with this job
        const video = await this.videoRepository.findById(job.videoId);
        if (!video) {
          throw new Error(`Video ${job.videoId} not found for job ${job.id}`);
        }
        
        // Download the source video from storage
        const localSourcePath = await this.downloadSourceVideo(video);
        
        // Use FFmpeg to transcode the video
        const transcodedPath = await this.transcodeVideo(localSourcePath, job.profile, video.id);
        
        // Upload the transcoded video to storage
        const storagePath = await this.uploadTranscodedVideo(transcodedPath, video.id, job.profile);
        
        // Update the video record with the transcoded file reference
        await this.updateVideoWithTranscodedFile(video.id, job.profile, storagePath);
        
        // Update job status to completed
        await this.updateJobStatus(job.id, 'completed');
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000; // Convert to seconds
        transcodingLatency.observe({ profile: job.profile, status: 'success' }, duration);
        transcodingSuccessRate.inc({ profile: job.profile });
        transcodingJobsCompleted.inc({ worker_type: this.useGPU ? 'gpu' : 'cpu', status: 'success' });
        
        console.log(`Worker ${this.workerId} completed job ${job.id} for video ${job.videoId} in ${duration.toFixed(2)}s`);
      } catch (error) {
        console.error(`Error processing job ${job.id} in worker ${this.workerId}:`, error);
        
        // Send alert for transcoding failure
        try {
          await this.alertingService.sendTranscodingFailureAlert(error as Error, job.videoId, job.profile);
        } catch (alertError) {
          console.error('Failed to send transcoding failure alert:', alertError);
        }
        
        // Update job status to failed
        await this.updateJobStatus(job.id, 'failed');
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000; // Convert to seconds
        transcodingLatency.observe({ profile: job.profile, status: 'failed' }, duration);
        transcodingJobsFailed.inc({ worker_type: this.useGPU ? 'gpu' : 'cpu', error_type: (error as Error).constructor.name });
        
        throw error;
      }
    });
  }

  /**
   * Download the source video from storage to local filesystem
   * @param video The video to download
   * @returns Local path to the downloaded video
   */
  private async downloadSourceVideo(video: Video): Promise<string> {
    // Extract object name from storage URL
    // Assuming format: s3://video-storage/originals/{videoId}
    const objectName = video.storageRefs.original.replace('s3://video-storage/', '');
    const localPath = this.storageService.generateTempFilePath(`source-${video.id}`);
    await this.storageService.downloadFile(objectName, localPath);
    return localPath;
  }

  /**
   * Transcode a video using FFmpeg
   * @param inputPath Path to the input video
   * @param profileName Name of the transcoding profile to use
   * @param videoId ID of the video being transcoded
   * @returns Path to the transcoded video
   */
  private async transcodeVideo(inputPath: string, profileName: string, videoId: string): Promise<string> {
    const outputPath = this.storageService.generateTempFilePath(`transcoded-${videoId}-${profileName}`);
    
    // Log transcoding start
    console.log(`Starting transcoding for video ${videoId} with profile ${profileName}`);
    
    try {
      // If this is a GPU worker and the profile doesn't already specify GPU usage,
      // we may need to modify the profile to use GPU
      if (this.useGPU && !profileName.includes('_gpu')) {
        profileName = `${profileName}_gpu`;
      }
      
      const result = await this.ffmpegService.transcodeVideo(inputPath, outputPath, profileName, this.gpuId);
      console.log(`Successfully transcoded video ${videoId} with profile ${profileName}`);
      return result;
    } catch (error) {
      console.error(`Failed to transcode video ${videoId} with profile ${profileName}:`, error);
      throw error;
    }
  }

  /**
   * Upload a transcoded video to storage
   * @param localPath Local path to the transcoded video
   * @param videoId ID of the video
   * @param profileName Name of the transcoding profile
   * @returns Storage path of the uploaded video
   */
  private async uploadTranscodedVideo(localPath: string, videoId: string, profileName: string): Promise<string> {
    const storagePath = `transcoded/${videoId}_${profileName}.mp4`;
    await this.storageService.uploadFile(localPath, storagePath);
    return storagePath;
  }

  /**
   * Update the video record with the transcoded file reference
   * @param videoId ID of the video to update
   * @param profileName Name of the transcoding profile
   * @param storagePath Storage path of the transcoded video
   */
  private async updateVideoWithTranscodedFile(videoId: string, profileName: string, storagePath: string): Promise<void> {
    const video = await this.videoRepository.findById(videoId);
    if (!video) {
      throw new Error(`Video ${videoId} not found`);
    }

    // Update the transcoded files map
    const updatedTranscoded = {
      ...video.storageRefs.transcoded,
      [profileName]: storagePath
    };

    // If this is the primary profile, update the video status to published
    const isPrimaryProfile = profileName === '720p' || profileName === '720p_gpu' || profileName === '1080p' || profileName === '1080p_gpu';
    const status = isPrimaryProfile ? 'published' : video.status;

    await this.videoRepository.update(videoId, {
      storageRefs: {
        ...video.storageRefs,
        transcoded: updatedTranscoded
      },
      status: status,
      updatedAt: new Date()
    });
    
    console.log(`Updated video ${videoId} with transcoded file for profile ${profileName}`);
  }

  /**
   * Update the status of a transcoding job
   * @param jobId The ID of the job to update
   * @param status The new status
   */
  private async updateJobStatus(jobId: string, status: TranscodingJob['status']): Promise<void> {
    try {
      // Update the job status in the database
      await this.transcodingJobRepository.update(jobId, { status, updatedAt: new Date() });
      console.log(`Updated job ${jobId} status to ${status}`);
    } catch (error) {
      console.error(`Error updating job ${jobId} status:`, error);
    }
  }
}