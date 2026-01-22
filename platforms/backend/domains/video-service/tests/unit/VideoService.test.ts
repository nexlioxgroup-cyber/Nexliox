import { VideoServiceImpl } from '../../src/application/services/VideoServiceImpl';
import { Video } from '../../src/domain/models/Video';
import { TranscodingJob } from '../../src/domain/models/TranscodingJob';
import { VideoView } from '../../src/domain/models/VideoView';
import { VideoFingerprint } from '../../src/domain/models/VideoFingerprint';
import { CopyrightMatch } from '../../src/domain/models/CopyrightMatch';
import { CopyrightPolicy } from '../../src/domain/models/CopyrightPolicy';
import { CopyrightDispute } from '../../src/domain/models/CopyrightDispute';
import { VideoRepository } from '../../src/domain/repositories/VideoRepository';
import { TranscodingJobRepository } from '../../src/domain/repositories/TranscodingJobRepository';
import { VideoViewRepository } from '../../src/domain/repositories/VideoViewRepository';
import { VideoFingerprintRepository } from '../../src/domain/repositories/VideoFingerprintRepository';
import { CopyrightMatchRepository } from '../../src/domain/repositories/CopyrightMatchRepository';
import { CopyrightPolicyRepository } from '../../src/domain/repositories/CopyrightPolicyRepository';
import { CopyrightDisputeRepository } from '../../src/domain/repositories/CopyrightDisputeRepository';

// Mock repository implementations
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
    const index = this.videos.findIndex(v => v.id === id);
    if (index === -1) throw new Error('Video not found');
    
    this.videos[index] = { ...this.videos[index], ...updates };
    return this.videos[index];
  }

  async delete(id: string): Promise<void> {
    const index = this.videos.findIndex(v => v.id === id);
    if (index !== -1) {
      this.videos.splice(index, 1);
    }
  }

  async updateViewCounts(videoId: string, total: number, credited: number): Promise<void> {
    const video = await this.findById(videoId);
    if (video) {
      video.viewCounts = { total, credited };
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
    const index = this.jobs.findIndex(j => j.id === id);
    if (index === -1) throw new Error('Transcoding job not found');
    
    this.jobs[index] = { ...this.jobs[index], ...updates };
    return this.jobs[index];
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
  private fingerprints: VideoFingerprint[] = [];

  async create(fingerprint: VideoFingerprint): Promise<VideoFingerprint> {
    this.fingerprints.push(fingerprint);
    return fingerprint;
  }

  async findById(id: string): Promise<VideoFingerprint | null> {
    return this.fingerprints.find(f => f.id === id) || null;
  }

  async findByVideoId(videoId: string): Promise<VideoFingerprint | null> {
    return this.fingerprints.find(f => f.videoId === videoId) || null;
  }

  async findByFingerprintHash(fingerprintHash: string): Promise<VideoFingerprint[]> {
    return this.fingerprints.filter(f => f.fingerprintHash === fingerprintHash);
  }

  async delete(id: string): Promise<void> {
    const index = this.fingerprints.findIndex(f => f.id === id);
    if (index !== -1) {
      this.fingerprints.splice(index, 1);
    }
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
  private matches: CopyrightMatch[] = [];

  async create(match: CopyrightMatch): Promise<CopyrightMatch> {
    this.matches.push(match);
    return match;
  }

  async findById(id: string): Promise<CopyrightMatch | null> {
    return this.matches.find(m => m.id === id) || null;
  }

  async findByVideoId(videoId: string): Promise<CopyrightMatch[]> {
    return this.matches.filter(m => m.videoId === videoId);
  }

  async update(id: string, match: Partial<CopyrightMatch>): Promise<CopyrightMatch> {
    const index = this.matches.findIndex(m => m.id === id);
    if (index === -1) throw new Error('Copyright match not found');
    
    this.matches[index] = { ...this.matches[index], ...match };
    return this.matches[index];
  }

  async delete(id: string): Promise<void> {
    const index = this.matches.findIndex(m => m.id === id);
    if (index !== -1) {
      this.matches.splice(index, 1);
    }
  }

  // Data retention method
  async deleteMatchesOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }
}

class MockCopyrightPolicyRepository implements CopyrightPolicyRepository {
  private policies: CopyrightPolicy[] = [];

  async create(policy: CopyrightPolicy): Promise<CopyrightPolicy> {
    this.policies.push(policy);
    return policy;
  }

  async findById(id: string): Promise<CopyrightPolicy | null> {
    return this.policies.find(p => p.id === id) || null;
  }

  async findByReferenceId(referenceId: string): Promise<CopyrightPolicy | null> {
    return this.policies.find(p => p.referenceId === referenceId) || null;
  }

  async update(id: string, updates: Partial<CopyrightPolicy>): Promise<CopyrightPolicy> {
    const policy = this.policies.find(p => p.id === id);
    if (!policy) throw new Error('Copyright policy not found');
    
    Object.assign(policy, updates);
    policy.updatedAt = new Date();
    return policy;
  }

  async delete(id: string): Promise<void> {
    const index = this.policies.findIndex(p => p.id === id);
    if (index !== -1) {
      this.policies.splice(index, 1);
    }
  }

  async findByRegion(region: string): Promise<CopyrightPolicy[]> {
    return this.policies.filter(p => p.region === region);
  }
}

class MockCopyrightDisputeRepository implements CopyrightDisputeRepository {
  private disputes: CopyrightDispute[] = [];

  async create(dispute: Omit<CopyrightDispute, 'id' | 'createdAt' | 'updatedAt'>): Promise<CopyrightDispute> {
    const newDispute: CopyrightDispute = {
      id: `dispute-${Date.now()}`,
      ...dispute,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.disputes.push(newDispute);
    return newDispute;
  }

  async findById(id: string): Promise<CopyrightDispute | null> {
    return this.disputes.find(d => d.id === id) || null;
  }

  async findByMatchId(matchId: string): Promise<CopyrightDispute[]> {
    return this.disputes.filter(d => d.matchId === matchId);
  }

  async findByVideoId(videoId: string): Promise<CopyrightDispute[]> {
    return this.disputes.filter(d => d.videoId === videoId);
  }

  async findByStatus(status: CopyrightDispute['status']): Promise<CopyrightDispute[]> {
    return this.disputes.filter(d => d.status === status);
  }

  async update(id: string, dispute: Partial<CopyrightDispute>): Promise<CopyrightDispute> {
    const index = this.disputes.findIndex(d => d.id === id);
    if (index === -1) throw new Error('Copyright dispute not found');
    
    this.disputes[index] = { ...this.disputes[index], ...dispute, updatedAt: new Date() };
    return this.disputes[index];
  }

  async delete(id: string): Promise<void> {
    const index = this.disputes.findIndex(d => d.id === id);
    if (index !== -1) {
      this.disputes.splice(index, 1);
    }
  }

  async findAll(): Promise<CopyrightDispute[]> {
    return [...this.disputes];
  }

  async findPendingDisputes(): Promise<CopyrightDispute[]> {
    return this.disputes.filter(d => d.status === 'pending');
  }

  // Data retention method
  async deleteDisputesOlderThan(cutoffDate: Date): Promise<number> {
    return 0;
  }
}

describe('VideoService', () => {
  let videoService: VideoServiceImpl;
  let mockVideoRepository: MockVideoRepository;
  let mockTranscodingJobRepository: MockTranscodingJobRepository;
  let mockVideoViewRepository: MockVideoViewRepository;
  let mockVideoFingerprintRepository: MockVideoFingerprintRepository;
  let mockCopyrightMatchRepository: MockCopyrightMatchRepository;
  let mockCopyrightPolicyRepository: MockCopyrightPolicyRepository;
  let mockCopyrightDisputeRepository: MockCopyrightDisputeRepository;

  beforeEach(() => {
    mockVideoRepository = new MockVideoRepository();
    mockTranscodingJobRepository = new MockTranscodingJobRepository();
    mockVideoViewRepository = new MockVideoViewRepository();
    mockVideoFingerprintRepository = new MockVideoFingerprintRepository();
    mockCopyrightMatchRepository = new MockCopyrightMatchRepository();
    mockCopyrightPolicyRepository = new MockCopyrightPolicyRepository();
    mockCopyrightDisputeRepository = new MockCopyrightDisputeRepository();
    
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
    
    // Set the copyright dispute repository
    (videoService as any).copyrightDisputeRepository = mockCopyrightDisputeRepository;
  });

  describe('createVideo', () => {
    it('should create a video with valid data', async () => {
      const video = await videoService.createVideo(
        'user-1',
        'Test Video',
        'This is a test video',
        'https://example.com/video.mp4'
      );

      expect(video).toBeDefined();
      expect(video.userId).toBe('user-1');
      expect(video.title).toBe('Test Video');
      expect(video.description).toBe('This is a test video');
      expect(video.storageRefs.original).toBe('https://example.com/video.mp4');
      expect(video.status).toBe('processing');
    });
  });

  describe('getVideoById', () => {
    it('should return a video by id', async () => {
      const createdVideo = await videoService.createVideo(
        'user-1',
        'Test Video',
        'This is a test video',
        'https://example.com/video.mp4'
      );

      const video = await videoService.getVideoById(createdVideo.id);

      expect(video).toBeDefined();
      expect(video?.id).toBe(createdVideo.id);
      expect(video?.title).toBe('Test Video');
    });

    it('should return null for non-existent video', async () => {
      const video = await videoService.getVideoById('non-existent-id');
      expect(video).toBeNull();
    });
  });

  describe('updateVideo', () => {
    it('should update a video with valid data', async () => {
      const createdVideo = await videoService.createVideo(
        'user-1',
        'Original Title',
        'Original description',
        'https://example.com/video.mp4'
      );

      const updatedVideo = await videoService.updateVideo(createdVideo.id, {
        title: 'Updated Title',
        visibility: 'public'
      });

      expect(updatedVideo).toBeDefined();
      expect(updatedVideo.title).toBe('Updated Title');
      expect(updatedVideo.visibility).toBe('public');
    });
  });

  describe('deleteVideo', () => {
    it('should delete a video', async () => {
      const createdVideo = await videoService.createVideo(
        'user-1',
        'Test Video',
        'This is a test video',
        'https://example.com/video.mp4'
      );

      await videoService.deleteVideo(createdVideo.id);

      const video = await videoService.getVideoById(createdVideo.id);
      expect(video).toBeNull();
    });
  });

  describe('initializeUpload', () => {
    it('should return an upload URL', async () => {
      const uploadUrl = await videoService.initializeUpload(
        'user-1',
        'test.mp4',
        'video/mp4',
        1024
      );

      expect(uploadUrl).toBeDefined();
      expect(uploadUrl).toContain('https://tus.video.nexliox.com/files/');
    });
  });

  describe('completeUpload', () => {
    it('should return video ID and processing status', async () => {
      const result = await videoService.completeUpload('upload-123');

      expect(result).toBeDefined();
      expect(result.videoId).toBeDefined();
      expect(result.status).toBe('processing');
    });
  });

  describe('getVideoManifest', () => {
    it('should return manifest URL and expiration date', async () => {
      // First create a video
      const createdVideo = await videoService.createVideo(
        'user-1',
        'Test Video',
        'This is a test video',
        'https://example.com/video.mp4'
      );
      
      // Update the video status to published and visibility to public so it can be accessed
      await mockVideoRepository.update(createdVideo.id, { 
        status: 'published',
        visibility: 'public'
      });
      
      const result = await videoService.getVideoManifest(createdVideo.id);

      expect(result).toBeDefined();
      expect(result.manifestUrl).toContain('https://cdn.video.nexliox.com/manifests/');
      expect(result.expiresAt).toBeInstanceOf(Date);
    });
  });

  describe('trackView', () => {
    it('should track a video view', async () => {
      const createdVideo = await videoService.createVideo(
        'user-1',
        'Test Video',
        'This is a test video',
        'https://example.com/video.mp4'
      );

      await videoService.trackView(
        createdVideo.id,
        'user-2',
        30,
        0.75,
        120
      );

      // Verify the view was tracked
      const views = await mockVideoViewRepository.findByVideoId(createdVideo.id, 10, 0);
      expect(views.length).toBe(1);
      expect(views[0].videoId).toBe(createdVideo.id);
      expect(views[0].userId).toBe('user-2');
      expect(views[0].playbackPosition).toBe(30);
      expect(views[0].viewportFraction).toBe(0.75);
    });
  });

  describe('requestCaptions', () => {
    it('should return processing status', async () => {
      // First create a video
      const createdVideo = await videoService.createVideo(
        'user-1',
        'Test Video',
        'This is a test video',
        'https://example.com/video.mp4'
      );
      
      const result = await videoService.requestCaptions(createdVideo.id);

      expect(result).toBeDefined();
      expect(result.status).toBe('processing');
    });
  });

  describe('getPlaylistPatterns', () => {
    it('should return playlist patterns', async () => {
      const result = await videoService.getPlaylistPatterns();

      expect(result).toBeDefined();
      expect(result.patterns).toBeInstanceOf(Array);
      expect(result.patterns.length).toBeGreaterThan(0);
    });
  });

  describe('matchFingerprint', () => {
    it('should return copyright matches', async () => {
      const result = await videoService.matchFingerprint('video-123');

      expect(result).toBeDefined();
      expect(result.matches).toBeInstanceOf(Array);
    });
  });

  describe('fileCopyrightDispute', () => {
    it('should file a copyright dispute', async () => {
      const mockMatch = {
        id: 'match-123',
        videoId: 'video-123',
        referenceId: 'ref-123',
        matchScore: 0.95,
        policy: {
          id: 'policy-123',
          referenceId: 'ref-123',
          action: 'block',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        status: 'confirmed',
        startTime: 10,
        endTime: 20,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockCopyrightMatchRepository.findById = jest.fn().mockResolvedValue(mockMatch);
      mockCopyrightDisputeRepository.create = jest.fn().mockResolvedValue({
        id: 'dispute-123',
        matchId: 'match-123',
        videoId: 'video-123',
        filerUserId: 'user-456',
        reason: 'Unauthorized use',
        description: 'This is my copyrighted content',
        status: 'pending',
        evidenceUrls: ['https://example.com/evidence1.jpg', 'https://example.com/evidence2.jpg'],
        createdAt: new Date(),
        updatedAt: new Date()
      } as CopyrightDispute);
      
      mockCopyrightMatchRepository.update = jest.fn().mockResolvedValue({
        ...mockMatch,
        status: 'disputed'
      });

      const result = await videoService.fileCopyrightDispute(
        'match-123',
        'user-456',
        'Unauthorized use',
        'This is my copyrighted content',
        ['https://example.com/evidence1.jpg', 'https://example.com/evidence2.jpg']
      );

      expect(result).toBeDefined();
      expect(result.id).toBeDefined(); // Changed from disputeId to id
      expect(mockCopyrightMatchRepository.update).toHaveBeenCalledWith('match-123', { status: 'disputed' });
    });

    it('should return dispute ID and pending status', async () => {
      // Set up mock for copyright match repository
      const mockMatch = {
        id: 'match-123',
        videoId: 'video-123',
        referenceId: 'ref-123',
        matchScore: 0.95,
        policy: {
          id: 'policy-123',
          referenceId: 'ref-123',
          action: 'block',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        status: 'confirmed',
        startTime: 10,
        endTime: 20,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockCopyrightMatchRepository.findById = jest.fn().mockResolvedValue(mockMatch);
      mockCopyrightDisputeRepository.create = jest.fn().mockResolvedValue({
        id: 'dispute-123',
        matchId: 'match-123',
        videoId: 'video-123',
        filerUserId: 'user-456',
        reason: 'Fair use',
        description: 'This is educational content',
        status: 'pending',
        evidenceUrls: [],
        createdAt: new Date(),
        updatedAt: new Date()
      } as CopyrightDispute);
      
      mockCopyrightMatchRepository.update = jest.fn().mockResolvedValue({
        ...mockMatch,
        status: 'disputed'
      });

      const result = await videoService.fileCopyrightDispute(
        'match-123',
        'user-456',
        'Fair use',
        'This is educational content'
      );

      expect(result).toBeDefined();
      expect(result.id).toBeDefined(); // Changed from disputeId to id
      expect(result.status).toBe('pending');
    });
  });

  describe('getVideoMetrics', () => {
    it('should return video metrics', async () => {
      const createdVideo = await videoService.createVideo(
        'user-1',
        'Test Video',
        'This is a test video',
        'https://example.com/video.mp4'
      );

      const metrics = await videoService.getVideoMetrics(createdVideo.id);

      expect(metrics).toBeDefined();
      expect(metrics.totalViews).toBe(0);
      expect(metrics.creditedViews).toBe(0);
    });
  });
});