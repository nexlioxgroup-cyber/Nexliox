import { VideoRepository } from '../../src/domain/repositories/VideoRepository';
import { PostgresVideoRepository } from '../../src/infrastructure/repositories/PostgresVideoRepository';
import { Video } from '../../src/domain/models/Video';
import { Pool } from 'pg';

// Mock database client
const mockQuery = jest.fn();
const mockDbClient = {
  query: mockQuery,
  connect: jest.fn(),
  release: jest.fn(),
};

const mockDbPool = {
  query: mockQuery,
} as unknown as Pool;

jest.mock('pg', () => {
  return {
    Pool: jest.fn().mockImplementation(() => {
      return {
        connect: () => Promise.resolve(mockDbClient),
        query: mockQuery,
      };
    }),
  };
});

describe('VideoRepository', () => {
  let videoRepository: VideoRepository;

  beforeEach(() => {
    videoRepository = new PostgresVideoRepository(mockDbPool);
    mockQuery.mockClear();
  });

  describe('create', () => {
    it('should create a video in the database', async () => {
      const videoData: Omit<Video, 'id' | 'createdAt' | 'updatedAt'> = {
        userId: 'user-1',
        title: 'Test Video',
        description: 'This is a test video',
        duration: 120,
        storageRefs: {
          original: 's3://bucket/videos/original.mp4',
          transcoded: {
            '720p': 's3://bucket/videos/720p.mp4',
            '480p': 's3://bucket/videos/480p.mp4',
          },
          thumbnail: 's3://bucket/videos/thumbnail.jpg',
        },
        captionsRef: 's3://bucket/videos/captions.srt',
        viewCounts: {
          total: 0,
          credited: 0,
        },
        status: 'processing',
        visibility: 'public',
      };

      mockQuery.mockResolvedValue({
        rows: [{
          id: 'video-1',
          user_id: 'user-1',
          title: 'Test Video',
          description: 'This is a test video',
          duration: 120,
          storage_refs: videoData.storageRefs,
          thumb_ref: 's3://bucket/videos/thumbnail.jpg',
          captions_ref: 's3://bucket/videos/captions.srt',
          view_counts: videoData.viewCounts,
          status: 'processing',
          visibility: 'public',
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      // Cast to any to avoid type issues in mock test
      const video = await videoRepository.create(videoData as any);

      expect(video).toBeDefined();
      expect(video.userId).toBe('user-1');
      expect(video.title).toBe('Test Video');
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should retrieve a video by ID', async () => {
      const videoId = 'video-1';
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: videoId,
          user_id: 'user-1',
          title: 'Test Video',
          description: 'This is a test video',
          duration: 120,
          storage_refs: {
            original: 's3://bucket/videos/original.mp4',
            transcoded: {
              '720p': 's3://bucket/videos/720p.mp4',
              '480p': 's3://bucket/videos/480p.mp4',
            },
            thumbnail: 's3://bucket/videos/thumbnail.jpg',
          },
          thumb_ref: 's3://bucket/videos/thumbnail.jpg',
          captions_ref: 's3://bucket/videos/captions.srt',
          view_counts: {
            total: 150,
            credited: 120,
          },
          status: 'published',
          visibility: 'public',
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const video = await videoRepository.findById(videoId);

      expect(video).toBeDefined();
      expect(video?.id).toBe(videoId);
      expect(video?.userId).toBe('user-1');
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should return null when video is not found', async () => {
      const videoId = 'non-existent-video';
      
      mockQuery.mockResolvedValue({
        rows: [],
      });

      const video = await videoRepository.findById(videoId);

      expect(video).toBeNull();
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findByUserId', () => {
    it('should retrieve videos by user ID with pagination', async () => {
      const userId = 'user-1';
      
      mockQuery.mockResolvedValue({
        rows: [
          {
            id: 'video-1',
            user_id: userId,
            title: 'Test Video 1',
            description: 'This is test video 1',
            duration: 120,
            storage_refs: {
              original: 's3://bucket/videos/original1.mp4',
              transcoded: {
                '720p': 's3://bucket/videos/720p1.mp4',
              },
              thumbnail: 's3://bucket/videos/thumbnail1.jpg',
            },
            thumb_ref: 's3://bucket/videos/thumbnail1.jpg',
            captions_ref: 's3://bucket/videos/captions1.srt',
            view_counts: {
              total: 150,
              credited: 120,
            },
            status: 'published',
            visibility: 'public',
            created_at: new Date(),
            updated_at: new Date(),
          },
          {
            id: 'video-2',
            user_id: userId,
            title: 'Test Video 2',
            description: 'This is test video 2',
            duration: 180,
            storage_refs: {
              original: 's3://bucket/videos/original2.mp4',
              transcoded: {
                '720p': 's3://bucket/videos/720p2.mp4',
              },
              thumbnail: 's3://bucket/videos/thumbnail2.jpg',
            },
            thumb_ref: 's3://bucket/videos/thumbnail2.jpg',
            captions_ref: 's3://bucket/videos/captions2.srt',
            view_counts: {
              total: 200,
              credited: 180,
            },
            status: 'published',
            visibility: 'private',
            created_at: new Date(),
            updated_at: new Date(),
          }
        ],
      });

      const videos = await videoRepository.findByUserId(userId, 10, 0);

      expect(videos).toBeDefined();
      expect(videos.length).toBe(2);
      expect(videos[0].userId).toBe(userId);
      expect(videos[1].userId).toBe(userId);
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update a video', async () => {
      const videoId = 'video-1';
      const updates = {
        title: 'Updated Test Video',
        description: 'This is an updated test video',
        visibility: 'private' as const,
      };
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: videoId,
          user_id: 'user-1',
          title: 'Updated Test Video',
          description: 'This is an updated test video',
          duration: 120,
          storage_refs: {
            original: 's3://bucket/videos/original.mp4',
            transcoded: {
              '720p': 's3://bucket/videos/720p.mp4',
            },
            thumbnail: 's3://bucket/videos/thumbnail.jpg',
          },
          thumb_ref: 's3://bucket/videos/thumbnail.jpg',
          captions_ref: 's3://bucket/videos/captions.srt',
          view_counts: {
            total: 150,
            credited: 120,
          },
          status: 'published',
          visibility: 'private',
          created_at: new Date(),
          updated_at: new Date(),
        }],
      });

      const video = await videoRepository.update(videoId, updates);

      expect(video).toBeDefined();
      expect(video.id).toBe(videoId);
      expect(video.title).toBe('Updated Test Video');
      expect(video.visibility).toBe('private');
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete a video', async () => {
      const videoId = 'video-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await videoRepository.delete(videoId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('updateViewCounts', () => {
    it('should update view counts for a video', async () => {
      const videoId = 'video-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await videoRepository.updateViewCounts(videoId, 200, 180);

      expect(mockQuery).toHaveBeenCalled();
    });
  });
});