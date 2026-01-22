import { spawn, exec } from 'child_process';
import { v4 as uuidv4 } from 'uuid';
import { promisify } from 'util';
import { transcodingLatency, transcodingSuccessRate, transcodingFailureRate } from '../observability/metrics';

const execAsync = promisify(exec);

export interface TranscodingProfile {
  name: string;
  width: number;
  height: number;
  bitrate: string;
  codec: string;
  useGPU?: boolean;
  preset?: string;
  crf?: number;
  profile?: string;
  level?: string;
  g?: number;
  bf?: number;
  refs?: number;
  b_strategy?: number;
  // GPU-specific parameters
  rc?: string;
  rc_lookahead?: number;
  spatial_aq?: number;
  temporal_aq?: number;
  aq_strength?: number;
  // Multi-GPU parameters
  gpu_id?: number;
  // Quality parameters
  quality?: number;
  // Performance parameters
  maxrate?: string;
  bufsize?: string;
}

export class FFmpegService {
  private readonly profiles: TranscodingProfile[] = [
    {
      name: '240p',
      width: 426,
      height: 240,
      bitrate: '400k',
      codec: 'libx264',
      preset: 'fast'
    },
    {
      name: '360p',
      width: 640,
      height: 480,
      bitrate: '800k',
      codec: 'libx264',
      preset: 'fast'
    },
    {
      name: '480p',
      width: 854,
      height: 480,
      bitrate: '1200k',
      codec: 'libx264',
      preset: 'fast'
    },
    {
      name: '720p',
      width: 1280,
      height: 720,
      bitrate: '2500k',
      codec: 'libx264',
      preset: 'fast'
    },
    {
      name: '1080p',
      width: 1920,
      height: 1080,
      bitrate: '5000k',
      codec: 'libx264',
      preset: 'fast'
    },
    {
      name: '720p_gpu',
      width: 1280,
      height: 720,
      bitrate: '2500k',
      codec: 'h264_nvenc',
      useGPU: true,
      preset: 'p4',
      profile: 'main',
      level: '4.1',
      g: 250,
      bf: 3,
      refs: 16,
      b_strategy: 1,
      rc: 'vbr',
      rc_lookahead: 32,
      spatial_aq: 1,
      temporal_aq: 1,
      aq_strength: 8,
      maxrate: '3000k',
      bufsize: '5000k'
    },
    {
      name: '1080p_gpu',
      width: 1920,
      height: 1080,
      bitrate: '5000k',
      codec: 'h264_nvenc',
      useGPU: true,
      preset: 'p4',
      profile: 'high',
      level: '5.1',
      g: 250,
      bf: 3,
      refs: 16,
      b_strategy: 1,
      rc: 'vbr',
      rc_lookahead: 32,
      spatial_aq: 1,
      temporal_aq: 1,
      aq_strength: 8,
      maxrate: '6000k',
      bufsize: '10000k'
    },
    {
      name: '4k_gpu',
      width: 3840,
      height: 2160,
      bitrate: '15000k',
      codec: 'h264_nvenc',
      useGPU: true,
      preset: 'p4',
      profile: 'high',
      level: '5.1',
      g: 250,
      bf: 3,
      refs: 16,
      b_strategy: 1,
      rc: 'vbr',
      rc_lookahead: 32,
      spatial_aq: 1,
      temporal_aq: 1,
      aq_strength: 8,
      maxrate: '18000k',
      bufsize: '30000k'
    },
    {
      name: '4k_gpu_hq',
      width: 3840,
      height: 2160,
      bitrate: '25000k',
      codec: 'h264_nvenc',
      useGPU: true,
      preset: 'p7',
      profile: 'high',
      level: '5.1',
      g: 250,
      bf: 3,
      refs: 16,
      b_strategy: 1,
      rc: 'vbr',
      rc_lookahead: 32,
      spatial_aq: 1,
      temporal_aq: 1,
      aq_strength: 15,
      quality: 0,
      maxrate: '30000k',
      bufsize: '50000k'
    }
  ];

  async transcodeVideo(inputPath: string, outputPath: string, profileName: string, gpuId?: number): Promise<string> {
    const startTime = Date.now();
    
    const profile = this.profiles.find(p => p.name === profileName);
    if (!profile) {
      transcodingFailureRate.inc({ profile: profileName, error_type: 'profile_not_found' });
      throw new Error(`Transcoding profile ${profileName} not found`);
    }

    const outputVideoPath = `${outputPath}_${profile.name}.mp4`;
    
    // Build FFmpeg arguments
    const args = [
      '-i', inputPath
    ];
    
    // Add video scaling
    args.push('-vf', `scale=${profile.width}:${profile.height}`);
    
    // Add video codec and bitrate
    args.push('-b:v', profile.bitrate);
    args.push('-c:v', profile.codec);
    
    // Add preset if available
    if (profile.preset) {
      args.push('-preset', profile.preset);
    }
    
    // Add CRF if available
    if (profile.crf !== undefined) {
      args.push('-crf', profile.crf.toString());
    }
    
    // Add profile if available
    if (profile.profile) {
      args.push('-profile:v', profile.profile);
    }
    
    // Add level if available
    if (profile.level) {
      args.push('-level', profile.level);
    }
    
    // Add GOP size if available
    if (profile.g !== undefined) {
      args.push('-g', profile.g.toString());
    }
    
    // Add B-frames if available
    if (profile.bf !== undefined) {
      args.push('-bf', profile.bf.toString());
    }
    
    // Add reference frames if available
    if (profile.refs !== undefined) {
      args.push('-refs', profile.refs.toString());
    }
    
    // Add B-frame strategy if available
    if (profile.b_strategy !== undefined) {
      args.push('-b_strategy', profile.b_strategy.toString());
    }
    
    // Add GPU-specific parameters if available
    if (profile.rc !== undefined) {
      args.push('-rc', profile.rc);
    }
    
    if (profile.rc_lookahead !== undefined) {
      args.push('-rc-lookahead', profile.rc_lookahead.toString());
    }
    
    if (profile.spatial_aq !== undefined) {
      args.push('-spatial-aq', profile.spatial_aq.toString());
    }
    
    if (profile.temporal_aq !== undefined) {
      args.push('-temporal-aq', profile.temporal_aq.toString());
    }
    
    if (profile.aq_strength !== undefined) {
      args.push('-aq-strength', profile.aq_strength.toString());
    }
    
    if (profile.quality !== undefined) {
      args.push('-quality', profile.quality.toString());
    }
    
    if (profile.maxrate !== undefined) {
      args.push('-maxrate', profile.maxrate);
    }
    
    if (profile.bufsize !== undefined) {
      args.push('-bufsize', profile.bufsize);
    }
    
    // Add GPU ID if specified for multi-GPU systems
    // If not in profile but passed as parameter, use the parameter
    const effectiveGpuId = profile.gpu_id !== undefined ? profile.gpu_id : gpuId;
    if (effectiveGpuId !== undefined) {
      args.push('-gpu', effectiveGpuId.toString());
    }
    
    // Add audio settings
    args.push('-c:a', 'aac');
    args.push('-b:a', '128k');
    
    // Add format and output options
    args.push('-f', 'mp4');
    args.push('-y'); // Overwrite output files
    args.push(outputVideoPath);
    
    console.log(`Transcoding with FFmpeg arguments: ${args.join(' ')}`);
    
    return new Promise((resolve, reject) => {
      const ffmpeg = spawn('ffmpeg', args);

      // Log FFmpeg output for debugging
      ffmpeg.stdout.on('data', (data) => {
        console.log(`FFmpeg stdout: ${data}`);
      });

      ffmpeg.stderr.on('data', (data) => {
        console.log(`FFmpeg stderr: ${data}`);
      });

      ffmpeg.on('close', (code) => {
        const duration = (Date.now() - startTime) / 1000; // Convert to seconds
        transcodingLatency.observe({ profile: profileName, status: code === 0 ? 'success' : 'failure' }, duration);
        
        if (code === 0) {
          transcodingSuccessRate.inc({ profile: profileName });
          resolve(outputVideoPath);
        } else {
          transcodingFailureRate.inc({ profile: profileName, error_type: 'ffmpeg_error' });
          reject(new Error(`FFmpeg process exited with code ${code}`));
        }
      });

      ffmpeg.on('error', (error) => {
        const duration = (Date.now() - startTime) / 1000; // Convert to seconds
        transcodingLatency.observe({ profile: profileName, status: 'error' }, duration);
        transcodingFailureRate.inc({ profile: profileName, error_type: 'spawn_error' });
        reject(error);
      });
    });
  }

  async generateThumbnail(inputPath: string, outputPath: string, timestamp: string = '00:00:01'): Promise<string> {
    const thumbnailPath = `${outputPath}_thumbnail.jpg`;
    
    // Try to extract a frame at the specified timestamp
    return new Promise((resolve, reject) => {
      const ffmpeg = spawn('ffmpeg', [
        '-i', inputPath,
        '-ss', timestamp,
        '-vframes', '1',
        '-f', 'image2',
        '-y', // Overwrite output files
        thumbnailPath
      ]);

      // Log FFmpeg output for debugging
      ffmpeg.stdout.on('data', (data) => {
        console.log(`FFmpeg thumbnail stdout: ${data}`);
      });

      ffmpeg.stderr.on('data', (data) => {
        console.log(`FFmpeg thumbnail stderr: ${data}`);
      });

      ffmpeg.on('close', (code) => {
        if (code === 0) {
          resolve(thumbnailPath);
        } else {
          reject(new Error(`FFmpeg thumbnail generation exited with code ${code}`));
        }
      });

      ffmpeg.on('error', (error) => {
        reject(error);
      });
    });
  }

  async generateWaveform(inputPath: string, outputPath: string): Promise<string> {
    const waveformPath = `${outputPath}_waveform.png`;
    
    return new Promise((resolve, reject) => {
      const ffmpeg = spawn('ffmpeg', [
        '-i', inputPath,
        '-filter_complex', 'showwavespic=s=640x120',
        '-frames:v', '1',
        '-f', 'image2',
        '-y', // Overwrite output files
        waveformPath
      ]);

      // Log FFmpeg output for debugging
      ffmpeg.stdout.on('data', (data) => {
        console.log(`FFmpeg waveform stdout: ${data}`);
      });

      ffmpeg.stderr.on('data', (data) => {
        console.log(`FFmpeg waveform stderr: ${data}`);
      });

      ffmpeg.on('close', (code) => {
        if (code === 0) {
          resolve(waveformPath);
        } else {
          reject(new Error(`FFmpeg waveform generation exited with code ${code}`));
        }
      });

      ffmpeg.on('error', (error) => {
        reject(error);
      });
    });
  }

  getAvailableProfiles(): TranscodingProfile[] {
    return [...this.profiles];
  }

  /**
   * Check if NVIDIA GPU is available for transcoding
   */
  async isNvidiaGPUAvailable(): Promise<boolean> {
    try {
      // Check if nvidia-smi is available
      await execAsync('nvidia-smi');
      return true;
    } catch (error) {
      console.log('NVIDIA GPU not available for transcoding');
      return false;
    }
  }

  /**
   * Get NVIDIA GPU information
   */
  async getNvidiaGPUInfo(): Promise<{ name: string; count: number } | null> {
    try {
      const { stdout } = await execAsync('nvidia-smi --query-gpu=name,count --format=csv,noheader,nounits');
      const lines = stdout.trim().split('\n');
      if (lines.length > 0) {
        const [name, countStr] = lines[0].split(', ');
        return {
          name: name.trim(),
          count: parseInt(countStr.trim())
        };
      }
      return null;
    } catch (error) {
      console.log('Failed to get NVIDIA GPU info:', error);
      return null;
    }
  }

  /**
   * Check if FFmpeg supports NVENC encoding
   */
  async isFFmpegNVENCSupported(): Promise<boolean> {
    try {
      const { stdout } = await execAsync('ffmpeg -encoders 2>/dev/null | grep nvenc');
      return stdout.includes('nvenc');
    } catch (error) {
      console.log('FFmpeg NVENC not supported:', error);
      return false;
    }
  }
}