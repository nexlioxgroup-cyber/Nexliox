import { Pool, QueryResult } from 'pg';
import { VideoServiceImpl } from '../../src/application/services/VideoServiceImpl';
import { PostgresVideoRepository } from '../../src/infrastructure/repositories/PostgresVideoRepository';
import { Video } from '../../src/domain/models/Video';
import { TranscodingJobRepository } from '../../src/domain/repositories/TranscodingJobRepository';
import { VideoViewRepository } from '../../src/domain/repositories/VideoViewRepository';
import { VideoFingerprintRepository } from '../../src/domain/repositories/VideoFingerprintRepository';
import { CopyrightMatchRepository } from '../../src/domain/repositories/CopyrightMatchRepository';
import { CopyrightPolicyRepository } from '../../src/domain/repositories/CopyrightPolicyRepository';

// Mock database pool
const mockDbPool = {
  query: jest.fn()
} as unknown as Pool;

describe('VideoService Integration', () => {
  let videoService: VideoServiceImpl;
  let videoRepository: PostgresVideoRepository;
  let transcodingJobRepository: TranscodingJobRepository;
  let videoViewRepository: VideoViewRepository;
  let videoFingerprintRepository: VideoFingerprintRepository;
  let copyrightMatchRepository: CopyrightMatchRepository;
  let copyrightPolicyRepository: CopyrightPolicyRepository;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Initialize repositories
    videoRepository = new PostgresVideoRepository(mockDbPool);
    transcodingJobRepository = {} as any;
    videoViewRepository = {} as any;
    videoFingerprintRepository = {} as any;
    copyrightMatchRepository = {} as any;
    copyrightPolicyRepository = {} as any;

    // Initialize video service
    videoService = new VideoServiceImpl(
      videoRepository,
      transcodingJobRepository,
      videoViewRepository,
      videoFingerprintRepository,
      copyrightMatchRepository,
      copyrightPolicyRepository
    );
  });

  describe('createVideo', () => {
    it('should create a video successfully', async () => {
      const userId = 'user-1';
      const title = 'Test Video';
      const description = 'This is a test video';
      const originalUrl = 's3://bucket/video.mp4';
      
      const mockVideo = {
        id: 'video-1',
        user_id: userId,
        title: title,
        description: description,
        duration: 120,
        storage_refs: {
          original: originalUrl,
          transcoded: {},
          thumbnail: 's3://bucket/thumbnail.jpg'
        },
        captions_ref: '',
        view_counts: {
          total: 0,
          credited: 0
        },
        status: 'processing',
        visibility: 'private',
        created_at: new Date(),
        updated_at: new Date(),
      };

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [mockVideo], rowCount: 1, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // create

      const video = await videoService.createVideo(userId, title, description, originalUrl);

      expect(video).toBeDefined();
      expect(video.userId).toBe(userId);
      expect(video.title).toBe(title);
      expect(video.description).toBe(description);
      expect(video.status).toBe('processing');
    });

    it('should throw an error for invalid video data', async () => {
      const userId = 'user-1';
      const title = ''; // Empty title
      const description = 'This is a test video';
      const originalUrl = 's3://bucket/video.mp4';

      await expect(
        videoService.createVideo(userId, title, description, originalUrl)
      ).rejects.toThrow('Title is required and must be a non-empty string');
    });
  });

  describe('getVideoById', () => {
    it('should retrieve a video by ID', async () => {
      const videoId = 'video-1';
      
      const mockVideo = {
        id: videoId,
        user_id: 'user-1',
        title: 'Test Video',
        description: 'This is a test video',
        duration: 120,
        storage_refs: {
          original: 's3://bucket/video.mp4',
          transcoded: {},
          thumbnail: 's3://bucket/thumbnail.jpg'
        },
        captions_ref: '',
        view_counts: {
          total: 100,
          credited: 80
        },
        status: 'published',
        visibility: 'public',
        created_at: new Date(),
        updated_at: new Date(),
      };

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [mockVideo], rowCount: 1, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findById

      const video = await videoService.getVideoById(videoId);

      expect(video).toBeDefined();
      expect(video?.id).toBe(videoId);
      expect(video?.title).toBe('Test Video');
      expect(video?.viewCounts.total).toBe(100);
    });

    it('should return null when video is not found', async () => {
      const videoId = 'non-existent-video';
      
      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // findById

      const video = await videoService.getVideoById(videoId);

      expect(video).toBeNull();
    });
  });

  describe('updateVideo', () => {
    it('should update a video successfully', async () => {
      const videoId = 'video-1';
      const updates = {
        title: 'Updated Video Title',
        description: 'Updated description',
        visibility: 'private' as 'public' | 'followers_only' | 'private'
      };
      
      const originalVideo = {
        id: videoId,
        user_id: 'user-1',
        title: 'Original Video Title',
        description: 'Original description',
        duration: 120,
        storage_refs: {
          original: 's3://bucket/video.mp4',
          transcoded: {},
          thumbnail: 's3://bucket/thumbnail.jpg'
        },
        captions_ref: '',
        view_counts: {
          total: 0,
          credited: 0
        },
        status: 'processing',
        visibility: 'public',
        created_at: new Date(),
        updated_at: new Date(),
      };

      const updatedVideo = {
        ...originalVideo,
        title: 'Updated Video Title',
        description: 'Updated description',
        visibility: 'private',
        updated_at: new Date(),
      };

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [updatedVideo], rowCount: 1, command: '', oid: 0, fields: [] };
      
      (mockDbPool.query as jest.Mock)
        .mockResolvedValueOnce(mockQueryResult); // update

      const video = await videoService.updateVideo(videoId, updates);

      expect(video).toBeDefined();
      expect(video.id).toBe(videoId);
      expect(video.title).toBe('Updated Video Title');
      expect(video.description).toBe('Updated description');
      expect(video.visibility).toBe('private');
    });

    it('should throw an error if video is not found', async () => {
      const videoId = 'non-existent-video';
      const updates = {
        title: 'Updated Video Title'
      };

      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 0, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // update

      await expect(
        videoService.updateVideo(videoId, updates)
      ).rejects.toThrow('Video not found');
    });
  });

  describe('deleteVideo', () => {
    it('should delete a video successfully', async () => {
      const videoId = 'video-1';
      
      // Mock database responses
      const mockQueryResult: QueryResult = { rows: [], rowCount: 1, command: '', oid: 0, fields: [] };
      (mockDbPool.query as jest.Mock).mockResolvedValueOnce(mockQueryResult); // delete

      await expect(videoService.deleteVideo(videoId)).resolves.not.toThrow();
      expect(mockDbPool.query).toHaveBeenCalled();
    });
  });
});