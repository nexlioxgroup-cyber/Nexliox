import { FFmpegService, TranscodingProfile } from '../../src/infrastructure/services/FFmpegService';

describe('FFmpegService', () => {
  let ffmpegService: FFmpegService;

  beforeEach(() => {
    ffmpegService = new FFmpegService();
  });

  describe('getAvailableProfiles', () => {
    it('should return available transcoding profiles', () => {
      const profiles = ffmpegService.getAvailableProfiles();
      
      expect(profiles).toBeDefined();
      expect(Array.isArray(profiles)).toBe(true);
      expect(profiles.length).toBeGreaterThan(0);
      
      // Check that we have both CPU and GPU profiles
      const cpuProfiles = profiles.filter(p => !p.useGPU);
      const gpuProfiles = profiles.filter(p => p.useGPU);
      
      expect(cpuProfiles.length).toBeGreaterThan(0);
      expect(gpuProfiles.length).toBeGreaterThan(0);
    });

    it('should include standard profiles', () => {
      const profiles = ffmpegService.getAvailableProfiles();
      
      const profile720p = profiles.find(p => p.name === '720p');
      const profile1080p = profiles.find(p => p.name === '1080p');
      
      expect(profile720p).toBeDefined();
      expect(profile720p?.width).toBe(1280);
      expect(profile720p?.height).toBe(720);
      
      expect(profile1080p).toBeDefined();
      expect(profile1080p?.width).toBe(1920);
      expect(profile1080p?.height).toBe(1080);
    });

    it('should include GPU profiles', () => {
      const profiles = ffmpegService.getAvailableProfiles();
      
      const profile720pGpu = profiles.find(p => p.name === '720p_gpu');
      const profile1080pGpu = profiles.find(p => p.name === '1080p_gpu');
      
      expect(profile720pGpu).toBeDefined();
      expect(profile720pGpu?.width).toBe(1280);
      expect(profile720pGpu?.height).toBe(720);
      expect(profile720pGpu?.useGPU).toBe(true);
      expect(profile720pGpu?.codec).toBe('h264_nvenc');
      
      expect(profile1080pGpu).toBeDefined();
      expect(profile1080pGpu?.width).toBe(1920);
      expect(profile1080pGpu?.height).toBe(1080);
      expect(profile1080pGpu?.useGPU).toBe(true);
      expect(profile1080pGpu?.codec).toBe('h264_nvenc');
    });
  });

  describe('transcodeVideo', () => {
    it('should throw error for non-existent profile', async () => {
      await expect(ffmpegService.transcodeVideo('input.mp4', 'output', 'non-existent-profile'))
        .rejects
        .toThrow('Transcoding profile non-existent-profile not found');
    });
  });
});