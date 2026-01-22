import { VideoService } from '../application/services/VideoService';
import { FFmpegService } from '../infrastructure/services/FFmpegService';
import { StorageService } from '../infrastructure/services/StorageService';
import { TranscodingJobRepository } from '../domain/repositories/TranscodingJobRepository';
import { VideoRepository } from '../domain/repositories/VideoRepository';
import { TranscodingWorker } from './TranscodingWorker';
import { GPUDetectionService } from '../infrastructure/services/GPUDetectionService';
import { transcodingQueueDepth, transcodingWorkersActive, transcodingJobsCompleted, transcodingJobsFailed } from '../infrastructure/observability/metrics';
import { TranscodingJob } from '../domain/models/TranscodingJob';

export class TranscodingPoolManager {
  private readonly videoService: VideoService;
  private readonly ffmpegService: FFmpegService;
  private readonly storageService: StorageService;
  private readonly transcodingJobRepository: TranscodingJobRepository;
  private readonly videoRepository: VideoRepository;
  private managementInterval: NodeJS.Timeout | null = null;
  private cpuWorkers: TranscodingWorker[] = [];
  private gpuWorkers: TranscodingWorker[] = [];
  private maxCPUWorkers: number;
  private maxGPUWorkers: number;
  private minWorkers: number;
  private gpuAvailable: boolean = false;
  private lastQueueDepth: number = 0;
  private scalingCooldown: number = 0;
  private readonly scalingHistory: number[] = [];
  private readonly scalingHistorySize: number = 10;
  // GPU resource tracking
  private gpuInfo: { name: string; count: number; memory: number; utilization: number } | null = null;
  // Job prioritization
  private jobPriorityQueue: TranscodingJob[] = [];
  // Worker health tracking
  private workerHealth: Map<string, { lastActive: Date; jobsCompleted: number; errors: number }> = new Map();

  constructor(
    videoService: VideoService,
    ffmpegService: FFmpegService,
    storageService: StorageService,
    transcodingJobRepository: TranscodingJobRepository,
    videoRepository: VideoRepository,
    maxCPUWorkers: number = 4,
    maxGPUWorkers: number = 2,
    minWorkers: number = 1
  ) {
    this.videoService = videoService;
    this.ffmpegService = ffmpegService;
    this.storageService = storageService;
    this.transcodingJobRepository = transcodingJobRepository;
    this.videoRepository = videoRepository;
    this.maxCPUWorkers = maxCPUWorkers;
    this.maxGPUWorkers = maxGPUWorkers;
    this.minWorkers = minWorkers;
  }

  /**
   * Start managing the transcoding pool
   * @param intervalMs Management interval in milliseconds (default: 30000ms = 30 seconds)
   */
  async start(intervalMs: number = 30000): Promise<void> {
    if (this.managementInterval) {
      console.warn('Transcoding Pool Manager is already running');
      return;
    }

    // Check GPU availability
    await this.checkGPUAvailability();
    
    console.log(`Starting Transcoding Pool Manager with interval ${intervalMs}ms`);
    console.log(`Worker pool configuration: CPU=${this.maxCPUWorkers}, GPU=${this.maxGPUWorkers}`);
    console.log(`GPU availability: ${this.gpuAvailable}`);
    
    // Initialize minimum workers
    this.initializeWorkers();
    
    this.managementInterval = setInterval(async () => {
      try {
        await this.manageTranscodingPool();
      } catch (error) {
        console.error('Error managing transcoding pool', error);
      }
    }, intervalMs);
  }

  /**
   * Stop managing the transcoding pool
   */
  stop(): void {
    if (this.managementInterval) {
      clearInterval(this.managementInterval);
      this.managementInterval = null;
      console.log('Transcoding Pool Manager stopped');
    }
    
    // Stop all workers
    this.stopAllWorkers();
  }

  /**
   * Check GPU availability for transcoding
   */
  private async checkGPUAvailability(): Promise<void> {
    try {
      // Check if NVIDIA GPU is available
      const nvidiaAvailable = await GPUDetectionService.isNvidiaGPUAvailable();
      
      if (nvidiaAvailable) {
        // Check if FFmpeg supports NVENC
        const nvencSupported = await GPUDetectionService.isFFmpegNVENCSupported();
        
        if (nvencSupported) {
          this.gpuAvailable = true;
          const gpuInfo = await GPUDetectionService.getNvidiaGPUInfo();
          this.gpuInfo = gpuInfo;
          console.log(`NVIDIA GPU detected: ${gpuInfo?.name} (${gpuInfo?.count} GPUs, ${gpuInfo?.memory}MB memory, ${gpuInfo?.utilization}% utilization)`);
        } else {
          console.log('NVIDIA GPU detected but FFmpeg does not support NVENC encoding');
        }
      } else {
        console.log('No NVIDIA GPU detected');
      }
    } catch (error) {
      console.warn('Error checking GPU availability:', error);
      this.gpuAvailable = false;
      this.gpuInfo = null;
    }
  }

  /**
   * Initialize the minimum number of workers
   */
  private initializeWorkers(): void {
    console.log('Initializing minimum worker pool');
    
    // Start minimum CPU workers
    for (let i = this.cpuWorkers.length; i < this.minWorkers; i++) {
      this.startCPUWorker();
    }
    
    // Start minimum GPU workers if GPU is available
    if (this.gpuAvailable) {
      for (let i = this.gpuWorkers.length; i < this.minWorkers; i++) {
        this.startGPUWorker();
      }
    }
  }

  /**
   * Start a new CPU transcoding worker
   */
  private startCPUWorker(): void {
    const worker = new TranscodingWorker(
      this.videoService,
      this.ffmpegService,
      this.storageService,
      this.transcodingJobRepository,
      this.videoRepository,
      false // useGPU = false
    );
    
    worker.start();
    this.cpuWorkers.push(worker);
    console.log(`Started CPU transcoding worker. Total CPU workers: ${this.cpuWorkers.length}`);
  }

  /**
   * Start a new GPU transcoding worker
   */
  private startGPUWorker(): void {
    // Assign GPU ID based on round-robin distribution across available GPUs
    const gpuId = this.gpuInfo && this.gpuInfo.count > 1 ? 
      this.gpuWorkers.length % this.gpuInfo.count : 
      undefined;
      
    const worker = new TranscodingWorker(
      this.videoService,
      this.ffmpegService,
      this.storageService,
      this.transcodingJobRepository,
      this.videoRepository,
      true, // useGPU = true
      gpuId
    );
    
    worker.start();
    this.gpuWorkers.push(worker);
    console.log(`Started GPU transcoding worker (GPU ID: ${gpuId}). Total GPU workers: ${this.gpuWorkers.length}`);
  }

  /**
   * Stop a CPU transcoding worker
   */
  private stopCPUWorker(): void {
    if (this.cpuWorkers.length > this.minWorkers) {
      const worker = this.cpuWorkers.pop();
      if (worker) {
        worker.stop();
        console.log(`Stopped CPU transcoding worker. Total CPU workers: ${this.cpuWorkers.length}`);
      }
    }
  }

  /**
   * Stop a GPU transcoding worker
   */
  private stopGPUWorker(): void {
    if (this.gpuWorkers.length > this.minWorkers) {
      const worker = this.gpuWorkers.pop();
      if (worker) {
        worker.stop();
        console.log(`Stopped GPU transcoding worker. Total GPU workers: ${this.gpuWorkers.length}`);
      }
    }
  }

  /**
   * Stop all workers
   */
  private stopAllWorkers(): void {
    // Stop all CPU workers
    while (this.cpuWorkers.length > 0) {
      const worker = this.cpuWorkers.pop();
      if (worker) {
        worker.stop();
      }
    }
    
    // Stop all GPU workers
    while (this.gpuWorkers.length > 0) {
      const worker = this.gpuWorkers.pop();
      if (worker) {
        worker.stop();
      }
    }
    
    console.log('All transcoding workers stopped');
  }

  /**
   * Manage the transcoding pool by autoscaling based on queue depth
   */
  private async manageTranscodingPool(): Promise<void> {
    console.debug('Managing transcoding pool');
    
    try {
      // Get pending job count with larger batch size for high-volume operations
      const pendingJobs = await this.transcodingJobRepository.findPendingJobs(500);
      const pendingJobCount = pendingJobs.length;
      
      console.debug(`Pending transcoding jobs: ${pendingJobCount}`);
      
      // Update metrics
      transcodingQueueDepth.set(pendingJobCount);
      transcodingWorkersActive.set({ worker_type: 'cpu' }, this.cpuWorkers.length);
      transcodingWorkersActive.set({ worker_type: 'gpu' }, this.gpuWorkers.length);
      
      // Apply scaling cooldown to prevent rapid scaling
      if (this.scalingCooldown > 0) {
        this.scalingCooldown--;
        console.debug(`Scaling cooldown: ${this.scalingCooldown}`);
        return;
      }
      
      // Check for queue depth trends to make more informed scaling decisions
      const queueTrend = pendingJobCount - this.lastQueueDepth;
      this.lastQueueDepth = pendingJobCount;
      
      // Update scaling history
      this.scalingHistory.push(pendingJobCount);
      if (this.scalingHistory.length > this.scalingHistorySize) {
        this.scalingHistory.shift();
      }
      
      // Calculate average queue depth over history
      const avgQueueDepth = this.scalingHistory.reduce((sum, val) => sum + val, 0) / this.scalingHistory.length;
      
      // Calculate scaling urgency based on current queue vs average
      const scalingUrgency = pendingJobCount / Math.max(avgQueueDepth, 1);
      
      // Performance optimization: Use more aggressive scaling for high-volume operations
      const cpuScaleThreshold = pendingJobCount > 100 ? this.cpuWorkers.length * 1.5 : this.cpuWorkers.length * 2;
      const cpuDownscaleThreshold = pendingJobCount < 50 ? this.cpuWorkers.length * 1.1 : this.cpuWorkers.length * 1.2;
      
      // Scale CPU workers based on queue depth, trend, and urgency
      if (pendingJobCount > cpuScaleThreshold && this.cpuWorkers.length < this.maxCPUWorkers) {
        // Scale up CPU workers if queue is growing and large
        const scaleUpFactor = Math.min(
          Math.ceil(pendingJobCount / (this.cpuWorkers.length + 1)), 
          this.maxCPUWorkers - this.cpuWorkers.length,
          2 // Limit scale up to 2 workers at a time for stability
        );
        console.log(`Scaling up ${scaleUpFactor} CPU workers: ${pendingJobCount} pending jobs, ${this.cpuWorkers.length} workers, trend: ${queueTrend}, urgency: ${scalingUrgency.toFixed(2)}`);
        
        for (let i = 0; i < scaleUpFactor; i++) {
          if (this.cpuWorkers.length < this.maxCPUWorkers) {
            this.startCPUWorker();
          }
        }
        
        // Adjust cooldown based on urgency and volume
        this.scalingCooldown = scalingUrgency > 3 ? 1 : 
                              scalingUrgency > 2 ? 2 : 
                              pendingJobCount > 200 ? 2 : 3;
      } else if (pendingJobCount < cpuDownscaleThreshold && this.cpuWorkers.length > this.minWorkers && queueTrend <= 0) {
        // Scale down CPU workers if queue is small and stable or decreasing
        const scaleDownFactor = Math.min(
          Math.floor(this.cpuWorkers.length / 3), // Scale down more aggressively when idle
          this.cpuWorkers.length - this.minWorkers,
          1 // Limit scale down to 1 worker at a time for stability
        );
        console.log(`Scaling down ${scaleDownFactor} CPU workers: ${pendingJobCount} pending jobs, ${this.cpuWorkers.length} workers, trend: ${queueTrend}, urgency: ${scalingUrgency.toFixed(2)}`);
        
        for (let i = 0; i < scaleDownFactor; i++) {
          if (this.cpuWorkers.length > this.minWorkers) {
            this.stopCPUWorker();
          }
        }
        
        // Adjust cooldown based on urgency
        this.scalingCooldown = pendingJobCount < 20 ? 3 : 2;
      }
      
      // Scale GPU workers based on queue depth, GPU availability, trend, and urgency
      if (this.gpuAvailable) {
        // Categorize jobs by priority and GPU requirements
        const gpuJobs = pendingJobs.filter(job => 
          job.profile.includes('gpu') || 
          job.profile === '720p' || 
          job.profile === '1080p' ||
          job.profile === '1440p' ||
          job.profile === '4k'
        );
        
        const highPriorityJobs = gpuJobs.filter(job => 
          job.profile.includes('hq') || job.profile === '4k' || job.profile === '4k_gpu' || job.profile === '4k_gpu_hq'
        );
        
        const mediumPriorityJobs = gpuJobs.filter(job => 
          job.profile === '1080p' || job.profile === '1080p_gpu' || job.profile === '1440p'
        );
        
        const lowPriorityJobs = gpuJobs.filter(job => 
          job.profile === '720p' || job.profile === '720p_gpu'
        );
        
        // Performance optimization: Use more aggressive scaling for GPU workers
        const gpuScaleThreshold = gpuJobs.length > 50 ? this.gpuWorkers.length * 1.2 : this.gpuWorkers.length * 1.5;
        
        if (gpuJobs.length > gpuScaleThreshold && this.gpuWorkers.length < this.maxGPUWorkers) {
          // Scale up GPU workers if there are GPU jobs and queue is growing
          const scaleUpFactor = Math.min(
            Math.ceil(gpuJobs.length / (this.gpuWorkers.length + 1)), 
            this.maxGPUWorkers - this.gpuWorkers.length,
            1 // Limit GPU scale up to 1 worker at a time for stability
          );
          console.log(`Scaling up ${scaleUpFactor} GPU workers: ${gpuJobs.length} GPU jobs (${highPriorityJobs.length} high, ${mediumPriorityJobs.length} medium, ${lowPriorityJobs.length} low), ${this.gpuWorkers.length} workers, trend: ${queueTrend}, urgency: ${scalingUrgency.toFixed(2)}`);
          
          for (let i = 0; i < scaleUpFactor; i++) {
            if (this.gpuWorkers.length < this.maxGPUWorkers) {
              this.startGPUWorker();
            }
          }
          
          // Adjust cooldown based on urgency and volume
          this.scalingCooldown = scalingUrgency > 3 ? 1 : 
                                scalingUrgency > 2 ? 2 : 
                                gpuJobs.length > 100 ? 2 : 3;
        } else if (gpuJobs.length < this.gpuWorkers.length && this.gpuWorkers.length > this.minWorkers && queueTrend <= 0) {
          // Scale down GPU workers if there are few GPU jobs and queue is stable or decreasing
          const scaleDownFactor = Math.min(
            Math.floor(this.gpuWorkers.length / 2),
            this.gpuWorkers.length - this.minWorkers,
            1 // Limit GPU scale down to 1 worker at a time for stability
          );
          console.log(`Scaling down ${scaleDownFactor} GPU workers: ${gpuJobs.length} GPU jobs, ${this.gpuWorkers.length} workers, trend: ${queueTrend}, urgency: ${scalingUrgency.toFixed(2)}`);
          
          for (let i = 0; i < scaleDownFactor; i++) {
            if (this.gpuWorkers.length > this.minWorkers) {
              this.stopGPUWorker();
            }
          }
          
          // Adjust cooldown based on urgency
          this.scalingCooldown = 2;
        }
        
        // Update GPU information periodically
        if (Date.now() % 60000 < 5000) { // Update every minute
          await this.checkGPUAvailability();
        }
      }
      
      console.debug('Transcoding pool management completed');
    } catch (error) {
      console.error('Error managing transcoding pool:', error);
    }
  }
}