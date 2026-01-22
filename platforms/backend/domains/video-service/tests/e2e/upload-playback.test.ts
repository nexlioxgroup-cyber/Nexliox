import { VideoServiceImpl } from '../../src/application/services/VideoServiceImpl';
import { Video } from '../../src/domain/models/Video';
import { TranscodingJob } from '../../src/domain/models/TranscodingJob';
import { VideoView } from '../../src/domain/models/VideoView';
import { VideoFingerprint } from '../../src/domain/models/VideoFingerprint';
import { VideoRepository } from '../../src/domain/repositories/VideoRepository';
import { TranscodingJobRepository } from '../../src/domain/repositories/TranscodingJobRepository';
import { VideoViewRepository } from '../../src/domain/repositories/VideoViewRepository';
import { VideoFingerprintRepository } from '../../src/domain/repositories/VideoFingerprintRepository';
import { CopyrightMatchRepository } from '../../src/domain/repositories/CopyrightMatchRepository';
import { CopyrightPolicyRepository } from '../../src/domain/repositories/CopyrightPolicyRepository';

// Mock repository implementations for e2e test
class MockVideoRepository implements VideoRepository {
  private videos: Video[] = [];

  async create(video: Video): Promise<Video> {
    this.videos.push(video);
    return video;
  }

  async findById(id: string): Promise<Video | null> {
    return this.videos.find(v => v.id === id) || null;
  }

  async findByUserId(userId: string, limit: number, offset: number): Promise<Video[]> {
    return this.videos.filter(v => v.userId === userId).slice(offset, offset + limit);
  }

  async update(id: string, updates: Partial<Video>): Promise<Video> {
    const video = this.videos.find(v => v.id === id);
    if (!video) throw new Error('Video not found');
    
    Object.assign(video, updates);
    video.updatedAt = new Date();
    return video;
  }

  async delete(id: string): Promise<void> {
    const index = this.videos.findIndex(v => v.id === id);
    if (index !== -1) {
      this.videos.splice(index, 1);
    }
  }

  async updateViewCounts(videoId: string, total: number, credited: number): Promise<void> {
    const video = this.videos.find(v => v.id === videoId);
    if (video) {
      video.viewCounts.total = total;
      video.viewCounts.credited = credited;
    }
  }

  // Data retention methods
  async deleteVideosOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }

  async anonymizeVideosOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }

  async archiveVideosOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }
  
  async findVideosNeedingAssets(since: Date): Promise<Video[]> {
    return [];
  }
  
  async findVideosNeedingAnalysis(since: Date): Promise<Video[]> {
    return [];
  }
  
  async findVideosNeedingCaptioning(since: Date): Promise<Video[]> {
    return [];
  }
}

class MockTranscodingJobRepository implements TranscodingJobRepository {
  private jobs: TranscodingJob[] = [];

  async create(job: TranscodingJob): Promise<TranscodingJob> {
    this.jobs.push(job);
    return job;
  }

  async findById(id: string): Promise<TranscodingJob | null> {
    return this.jobs.find(j => j.id === id) || null;
  }

  async findByVideoId(videoId: string): Promise<TranscodingJob[]> {
    return this.jobs.filter(j => j.videoId === videoId);
  }

  async update(id: string, updates: Partial<TranscodingJob>): Promise<TranscodingJob> {
    const job = this.jobs.find(j => j.id === id);
    if (!job) throw new Error('Transcoding job not found');
    
    Object.assign(job, updates);
    job.updatedAt = new Date();
    return job;
  }

  async delete(id: string): Promise<void> {
    const index = this.jobs.findIndex(j => j.id === id);
    if (index !== -1) {
      this.jobs.splice(index, 1);
    }
  }

  async findPendingJobs(limit: number): Promise<TranscodingJob[]> {
    return this.jobs.filter(j => j.status === 'pending').slice(0, limit);
  }

  // Data retention method
  async deleteJobsOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }
}

class MockVideoViewRepository implements VideoViewRepository {
  private views: VideoView[] = [];

  async create(view: VideoView): Promise<VideoView> {
    this.views.push(view);
    return view;
  }

  async findById(id: string): Promise<VideoView | null> {
    return this.views.find(v => v.id === id) || null;
  }

  async findByVideoId(videoId: string, limit: number, offset: number): Promise<VideoView[]> {
    return this.views.filter(v => v.videoId === videoId).slice(offset, offset + limit);
  }

  async findByUserId(userId: string, limit: number, offset: number): Promise<VideoView[]> {
    return this.views.filter(v => v.userId === userId).slice(offset, offset + limit);
  }

  async countByVideoId(videoId: string): Promise<number> {
    return this.views.filter(v => v.videoId === videoId).length;
  }

  async delete(id: string): Promise<void> {
    const index = this.views.findIndex(v => v.id === id);
    if (index !== -1) {
      this.views.splice(index, 1);
    }
  }

  // Data retention method
  async deleteViewsOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }
  
  async findRecentViews(since: Date): Promise<VideoView[]> {
    return [];
  }
  
  async getViewCount(videoId: string): Promise<number> {
    return this.views.filter(v => v.videoId === videoId).length;
  }
  
  async getCreditedViewCount(videoId: string): Promise<number> {
    return this.views.filter(v => v.videoId === videoId && v.counted).length;
  }
}

class MockVideoFingerprintRepository implements VideoFingerprintRepository {
  async create(fingerprint: any): Promise<any> {
    return fingerprint;
  }

  async findById(id: string): Promise<any | null> {
    return null;
  }

  async findByVideoId(videoId: string): Promise<any | null> {
    return null;
  }

  async findByFingerprintHash(fingerprintHash: string): Promise<any[]> {
    return [];
  }

  async delete(id: string): Promise<void> {
    // Mock implementation
  }

  // Data retention method
  async deleteFingerprintsOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }
  
  async findRecentFingerprints(since: Date): Promise<VideoFingerprint[]> {
    return [];
  }
}

class MockCopyrightMatchRepository implements CopyrightMatchRepository {
  async create(match: any): Promise<any> {
    return match;
  }

  async findById(id: string): Promise<any | null> {
    return null;
  }

  async findByVideoId(videoId: string): Promise<any[]> {
    return [];
  }

  async update(id: string, updates: Partial<any>): Promise<any> {
    throw new Error('Method not implemented.');
  }

  async delete(id: string): Promise<void> {
    // Mock implementation
  }

  // Data retention method
  async deleteMatchesOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }
}

class MockCopyrightPolicyRepository implements CopyrightPolicyRepository {
  async create(policy: any): Promise<any> {
    return policy;
  }

  async findById(id: string): Promise<any | null> {
    return null;
  }

  async findByReferenceId(referenceId: string): Promise<any | null> {
    return null;
  }

  async update(id: string, updates: Partial<any>): Promise<any> {
    throw new Error('Method not implemented.');
  }

  async delete(id: string): Promise<void> {
    // Mock implementation
  }
  
  async findByRegion(region: string): Promise<any[]> {
    return [];
  }
}

describe('Video Service End-to-End Flow', () => {
  let videoService: VideoServiceImpl;
  let mockVideoRepository: MockVideoRepository;
  let mockTranscodingJobRepository: MockTranscodingJobRepository;
  let mockVideoViewRepository: MockVideoViewRepository;
  let mockVideoFingerprintRepository: MockVideoFingerprintRepository;
  let mockCopyrightMatchRepository: MockCopyrightMatchRepository;
  let mockCopyrightPolicyRepository: MockCopyrightPolicyRepository;

  beforeEach(() => {
    mockVideoRepository = new MockVideoRepository();
    mockTranscodingJobRepository = new MockTranscodingJobRepository();
    mockVideoViewRepository = new MockVideoViewRepository();
    mockVideoFingerprintRepository = new MockVideoFingerprintRepository();
    mockCopyrightMatchRepository = new MockCopyrightMatchRepository();
    mockCopyrightPolicyRepository = new MockCopyrightPolicyRepository();

    // Create mock repositories for the remaining required dependencies
    const mockScheduledVideoRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByIdempotencyToken: jest.fn()
    } as any;
    
    const mockCollaborativeVideoRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      findByCollaboratorId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn()
    } as any;
    
    const mockSuperChatRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByVideoId: jest.fn(),
      findByUserId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn()
    } as any;
    
    const mockTipRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByVideoId: jest.fn(),
      findByFromUserId: jest.fn(),
      findByToUserId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn()
    } as any;
    
    videoService = new VideoServiceImpl(
      mockVideoRepository,
      mockTranscodingJobRepository,
      mockVideoViewRepository,
      mockVideoFingerprintRepository,
      mockCopyrightMatchRepository,
      mockCopyrightPolicyRepository,
      mockScheduledVideoRepository,
      mockCollaborativeVideoRepository,
      mockSuperChatRepository,
      mockTipRepository
    );
  });

  describe('Upload and Playback Flow', () => {
    it('should complete the full upload and playback flow', async () => {
      const userId = 'user-123';
      const filename = 'test-video.mp4';
      const contentType = 'video/mp4';

      // Step 1: Initialize upload
      const uploadUrl = await videoService.initializeUpload(userId, filename, contentType);
      expect(uploadUrl).toBeDefined();
      expect(uploadUrl).toContain('https://tus.video.nexliox.com/files/');

      // Extract video ID from upload URL (in a real implementation, this would be done differently)
      const videoId = uploadUrl.split('/').pop() || 'video-id';

      // Step 2: Complete upload
      const uploadResult = await videoService.completeUpload(uploadUrl);
      expect(uploadResult).toBeDefined();
      expect(uploadResult.videoId).toBe(videoId);
      expect(uploadResult.status).toBe('processing');

      // Verify transcoding job was created
      const transcodingJobs = await mockTranscodingJobRepository.findByVideoId(videoId);
      expect(transcodingJobs.length).toBe(1);
      expect(transcodingJobs[0].videoId).toBe(videoId);
      expect(transcodingJobs[0].status).toBe('pending');

      // Step 3: Create video metadata
      // Use the same videoId as the upload URL
      const video = await videoService.createVideo(
        userId,
        'Test Video',
        'This is a test video for e2e testing',
        'https://storage.example.com/original/test-video.mp4'
      );
      
      // Update the video ID to match the upload URL
      const updatedVideoObj = await mockVideoRepository.update(video.id, { id: videoId } as Partial<Video>);
      expect(updatedVideoObj).toBeDefined();
      expect(video).toBeDefined();
      expect(video.userId).toBe(userId);
      expect(video.title).toBe('Test Video');
      expect(video.status).toBe('processing');

      // Simulate video processing completion by setting status to 'published' and visibility to 'public'
      await mockVideoRepository.update(videoId, { status: 'published', visibility: 'public' });

      // Step 4: Get video manifest
      const manifest = await videoService.getVideoManifest(videoId);
      expect(manifest).toBeDefined();
      expect(manifest.manifestUrl).toContain('https://cdn.video.nexliox.com/manifests/');
      expect(manifest.expiresAt).toBeInstanceOf(Date);

      // Step 5: Track view
      await videoService.trackView(
        videoId,
        'viewer-456',
        40,  // 40 seconds playback (>30% of 120s video)
        0.75, // 75% viewport
        120   // 2 minute video
      );

      // Verify view was tracked
      const views = await mockVideoViewRepository.findByVideoId(videoId, 10, 0);
      expect(views.length).toBe(1);
      expect(views[0].videoId).toBe(videoId);
      expect(views[0].userId).toBe('viewer-456');
      expect(views[0].playbackPosition).toBe(40);
      expect(views[0].viewportFraction).toBe(0.75);
      expect(views[0].counted).toBe(true); // Should be counted as >30% watched and >50% viewport

      // Verify view counts were updated
      const updatedVideo = await mockVideoRepository.findById(videoId);
      expect(updatedVideo).toBeDefined();
      expect(updatedVideo?.viewCounts.total).toBe(1);
      expect(updatedVideo?.viewCounts.credited).toBe(1);

      // Step 6: Request captions
      const captionsResult = await videoService.requestCaptions(videoId);
      expect(captionsResult).toBeDefined();
      expect(captionsResult.status).toBe('processing');
    });

    it('should handle partial view tracking correctly', async () => {
      const userId = 'user-123';
      const filename = 'test-video.mp4';
      const contentType = 'video/mp4';

      // Initialize and complete upload
      const uploadUrl = await videoService.initializeUpload(userId, filename, contentType);
      const videoId = uploadUrl.split('/').pop() || 'video-id';
      await videoService.completeUpload(uploadUrl);

      // Create video metadata
      const video = await videoService.createVideo(
        userId,
        'Test Video',
        'This is a test video for e2e testing',
        'https://storage.example.com/original/test-video.mp4'
      );
      
      // Update the video ID to match the upload URL
      const updatedVideoObj = await mockVideoRepository.update(video.id, { id: videoId } as Partial<Video>);
      expect(updatedVideoObj).toBeDefined();

      // Simulate video processing completion by setting status to 'published' and visibility to 'public'
      await mockVideoRepository.update(videoId, { status: 'published', visibility: 'public' });

      // Track a partial view that shouldn't be counted
      await videoService.trackView(
        videoId,
        'viewer-456',
        10,  // 10 seconds playback (<30% of 120s video)
        0.3, // 30% viewport (<50%)
        120  // 2 minute video
      );

      // Verify view was tracked but not counted
      const views = await mockVideoViewRepository.findByVideoId(videoId, 10, 0);
      expect(views.length).toBe(1);
      expect(views[0].counted).toBe(false);

      // Verify view counts were not updated
      const updatedVideo = await mockVideoRepository.findById(videoId);
      expect(updatedVideo).toBeDefined();
      expect(updatedVideo?.viewCounts.total).toBe(0);
      expect(updatedVideo?.viewCounts.credited).toBe(0);
    });
  });
});