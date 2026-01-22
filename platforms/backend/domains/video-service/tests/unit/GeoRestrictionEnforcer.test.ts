import { GeoRestrictionEnforcer } from '../../src/background-jobs/GeoRestrictionEnforcer';
import { VideoService } from '../../src/application/services/VideoService';
import { GeoRestrictionService } from '../../src/application/services/GeoRestrictionService';
import { Video } from '../../src/domain/models/Video';
import { VideoRepository } from '../../src/domain/repositories/VideoRepository';
import { GeoRestrictionRepository } from '../../src/domain/repositories/GeoRestrictionRepository';

// Mock services
const mockVideoService = {
  // Add any methods that GeoRestrictionEnforcer might call
} as unknown as VideoService;

const mockGeoRestrictionService = {
  isVideoAccessibleFromRegion: jest.fn()
} as unknown as GeoRestrictionService;

// Mock repositories
const mockVideoRepository = {
  // Add any methods that GeoRestrictionEnforcer might call
} as unknown as VideoRepository;

const mockGeoRestrictionRepository = {
  // Add any methods that GeoRestrictionEnforcer might call
} as unknown as GeoRestrictionRepository;

describe('GeoRestrictionEnforcer', () => {
  let geoRestrictionEnforcer: GeoRestrictionEnforcer;
  let mockVideo: Video;

  beforeEach(() => {
    geoRestrictionEnforcer = new GeoRestrictionEnforcer(mockVideoService, mockVideoRepository, mockGeoRestrictionService, mockGeoRestrictionRepository);

    mockVideo = {
      id: 'video-123',
      userId: 'user-123',
      title: 'Test Video',
      description: 'This is a test video',
      duration: 120,
      storageRefs: {
        original: 's3://bucket/videos/video-123/original.mp4',
        transcoded: {
          '720p': 's3://bucket/videos/video-123/720p.mp4'
        },
        thumbnail: 's3://bucket/videos/video-123/thumb.jpg'
      },
      captionsRef: 's3://bucket/videos/video-123/captions.srt',
      viewCounts: {
        total: 0,
        credited: 0
      },
      geoRestrictions: {
        allowedRegions: ['US', 'CA'],
        blockedRegions: [],
        whitelistMode: true
      },
      status: 'published',
      visibility: 'public',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Clear all mocks
    jest.clearAllMocks();
  });

  afterEach(() => {
    // Clean up any intervals
    geoRestrictionEnforcer.stop();
  });

  describe('start', () => {
    it('should start the Geo-Restriction enforcer', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      geoRestrictionEnforcer.start(100); // Use a short interval for testing
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Starting Geo-Restriction Enforcer with interval 100ms');
      
      consoleLogSpy.mockRestore();
    });

    it('should warn if already started', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      geoRestrictionEnforcer.start();
      geoRestrictionEnforcer.start(); // Try to start again
      
      expect(consoleWarnSpy).toHaveBeenCalledWith('Geo-Restriction Enforcer is already running');
      
      consoleWarnSpy.mockRestore();
    });
  });

  describe('stop', () => {
    it('should stop the Geo-Restriction enforcer', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      geoRestrictionEnforcer.start();
      geoRestrictionEnforcer.stop();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Geo-Restriction Enforcer stopped');
      
      consoleLogSpy.mockRestore();
    });
  });

  describe('processVideosForGeoRestriction', () => {
    it('should process multiple videos for geo-restriction', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const videos = [mockVideo, { ...mockVideo, id: 'video-456' } as Video];
      
      await geoRestrictionEnforcer.processVideosForGeoRestriction(videos);
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Processing 2 videos for geo-restriction enforcement');
      expect(consoleLogSpy).toHaveBeenCalledWith('Successfully processed 2 videos for geo-restriction enforcement');
      
      consoleLogSpy.mockRestore();
    });
  });
});