import { spawn } from 'child_process';

export class GPUDetectionService {
  /**
   * Check if NVIDIA GPU is available for transcoding
   * @returns Promise that resolves to whether NVIDIA GPU is available
   */
  static async isNvidiaGPUAvailable(): Promise<boolean> {
    try {
      // Check if nvidia-smi is available
      const result = await this.executeCommand('nvidia-smi', ['--query-gpu=name', '--format=csv,noheader,nounits']);
      
      // If we get a result, GPU is available
      return result.trim().length > 0;
    } catch (error) {
      console.debug('NVIDIA GPU not detected:', error);
      return false;
    }
  }

  /**
   * Get NVIDIA GPU information
   * @returns Promise that resolves to GPU information or null if not available
   */
  static async getNvidiaGPUInfo(): Promise<{ name: string; count: number; memory: number; utilization: number } | null> {
    try {
      // Get GPU names
      const namesResult = await this.executeCommand('nvidia-smi', ['--query-gpu=name', '--format=csv,noheader,nounits']);
      const names = namesResult.trim().split('\n').filter(name => name.trim().length > 0);
      
      if (names.length === 0) {
        return null;
      }
      
      // Get GPU memory info
      const memoryResult = await this.executeCommand('nvidia-smi', ['--query-gpu=memory.total', '--format=csv,noheader,nounits']);
      const memoryValues = memoryResult.trim().split('\n').filter(val => val.trim().length > 0);
      const totalMemory = memoryValues.length > 0 ? parseInt(memoryValues[0].trim()) : 0;
      
      // Get GPU utilization info
      const utilizationResult = await this.executeCommand('nvidia-smi', ['--query-gpu=utilization.gpu', '--format=csv,noheader,nounits']);
      const utilizationValues = utilizationResult.trim().split('\n').filter(val => val.trim().length > 0);
      const avgUtilization = utilizationValues.length > 0 ? 
        utilizationValues.map(val => parseInt(val.trim())).reduce((sum, val) => sum + val, 0) / utilizationValues.length : 0;
      
      return {
        name: names[0].trim(),
        count: names.length,
        memory: totalMemory,
        utilization: Math.round(avgUtilization)
      };
    } catch (error) {
      console.debug('Error getting NVIDIA GPU info:', error);
      return null;
    }
  }

  /**
   * Check if FFmpeg supports NVIDIA NVENC encoding
   * @returns Promise that resolves to whether FFmpeg supports NVENC
   */
  static async isFFmpegNVENCSupported(): Promise<boolean> {
    try {
      const result = await this.executeCommand('ffmpeg', ['-h', 'encoder=h264_nvenc']);
      return result.includes('h264_nvenc');
    } catch (error) {
      console.debug('FFmpeg NVENC not supported:', error);
      return false;
    }
  }

  /**
   * Execute a command and return its output
   * @param command Command to execute
   * @param args Command arguments
   * @returns Promise that resolves to command output
   */
  private static async executeCommand(command: string, args: string[]): Promise<string> {
    return new Promise((resolve, reject) => {
      const process = spawn(command, args);
      let stdout = '';
      let stderr = '';

      process.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      process.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      process.on('close', (code) => {
        if (code === 0) {
          resolve(stdout);
        } else {
          reject(new Error(`Command failed with code ${code}: ${stderr}`));
        }
      });

      process.on('error', (error) => {
        reject(error);
      });
    });
  }
}