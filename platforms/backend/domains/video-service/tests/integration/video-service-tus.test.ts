import { VideoServiceImpl } from '../../src/application/services/VideoServiceImpl';
import { TUSServer } from '../../src/infrastructure/services/TUSServer';
import * as fs from 'fs/promises';
import * as path from 'path';

// Mock repository implementations
class MockVideoRepository {
  async create(video: any) {
    return video;
  }
  
  async findById(id: string) {
    return null;
  }
}

class MockTranscodingJobRepository {
  async create(job: any) {
    return job;
  }
}

class MockVideoViewRepository {}
class MockVideoFingerprintRepository {}
class MockCopyrightMatchRepository {
  async findByVideoId(videoId: string): Promise<any[]> {
    return [];
  }
}
class MockCopyrightPolicyRepository {
  async findByReferenceId(referenceId: string): Promise<any> {
    return null;
  }
  
  async findByRegion(region: string): Promise<any[]> {
    return [];
  }
}

describe('VideoService TUS Integration', () => {
  let videoService: VideoServiceImpl;
  let tusServer: TUSServer;
  const testStoragePath = './test-tus-storage-integration';

  beforeAll(async () => {
    // Clean up any existing test storage
    try {
      await fs.rm(testStoragePath, { recursive: true, force: true });
    } catch (error) {
      // Ignore errors if directory doesn't exist
    }
  });

  afterAll(async () => {
    // Clean up test storage
    try {
      await fs.rm(testStoragePath, { recursive: true, force: true });
    } catch (error) {
      // Ignore errors
    }
  });

  beforeEach(() => {
    const videoRepository = new MockVideoRepository() as any;
    const transcodingJobRepository = new MockTranscodingJobRepository() as any;
    const videoViewRepository = new MockVideoViewRepository() as any;
    const videoFingerprintRepository = new MockVideoFingerprintRepository() as any;
    const copyrightMatchRepository = new MockCopyrightMatchRepository() as any;
    const copyrightPolicyRepository = new MockCopyrightPolicyRepository() as any;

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
      videoRepository,
      transcodingJobRepository,
      videoViewRepository,
      videoFingerprintRepository,
      copyrightMatchRepository,
      copyrightPolicyRepository,
      mockScheduledVideoRepository,
      mockCollaborativeVideoRepository,
      mockSuperChatRepository,
      mockTipRepository
    );

    tusServer = new TUSServer({
      path: '/tus',
      storagePath: testStoragePath,
      maxSize: 1024 * 1024, // 1MB for testing
      expireHours: 1
    });

    videoService.setTUSServer(tusServer);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('initializeUpload', () => {
    it('should return a TUS upload URL when TUS server is available', async () => {
      const uploadUrl = await videoService.initializeUpload(
        'user-123',
        'test-video.mp4',
        'video/mp4',
        1024
      );

      expect(uploadUrl).toBeDefined();
      expect(uploadUrl).toContain('http://localhost:3003/tus/');
    });

    it('should validate file type', async () => {
      await expect(videoService.initializeUpload(
        'user-123',
        'test-video.txt',
        'text/plain',
        1024
      )).rejects.toThrow('Unsupported video format');
    });

    it('should validate file size', async () => {
      await expect(videoService.initializeUpload(
        'user-123',
        'test-video.mp4',
        'video/mp4',
        10 * 1024 * 1024 * 1024 + 1 // 10GB + 1 byte
      )).rejects.toThrow('File size exceeds 10GB limit');
    });
  });

  describe('completeUpload', () => {
    it('should throw error for non-existent upload', async () => {
      await expect(videoService.completeUpload('non-existent-id'))
        .rejects
        .toThrow('Failed to validate upload completion');
    });
  });
});