import { GeoRestrictionServiceImpl } from '../../src/application/services/GeoRestrictionService';
import { Video } from '../../src/domain/models/Video';

// Mock repository
const mockGeoRestrictionRepository = {
  create: jest.fn(),
  findByVideoId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findAll: jest.fn()
};

describe('GeoRestrictionService', () => {
  let geoRestrictionService: GeoRestrictionServiceImpl;
  let mockVideo: Video;

  beforeEach(() => {
    geoRestrictionService = new GeoRestrictionServiceImpl(mockGeoRestrictionRepository as any);
    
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
        total: 100,
        credited: 50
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

  describe('createGeoRestriction', () => {
    it('should create a geo restriction', async () => {
      const mockGeoRestriction = {
        id: 'geo-123',
        videoId: 'video-123',
        allowedRegions: ['US', 'CA'],
        blockedRegions: [],
        whitelistMode: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockGeoRestrictionRepository.create.mockResolvedValue(mockGeoRestriction);

      const result = await geoRestrictionService.createGeoRestriction('video-123', ['US', 'CA'], [], true);

      expect(result).toEqual(mockGeoRestriction);
      expect(mockGeoRestrictionRepository.create).toHaveBeenCalledWith({
        videoId: 'video-123',
        allowedRegions: ['US', 'CA'],
        blockedRegions: [],
        whitelistMode: true
      });
    });

    it('should throw an error when trying to create whitelist with blocked regions', async () => {
      await expect(geoRestrictionService.createGeoRestriction('video-123', ['US'], ['CA'], true))
        .rejects
        .toThrow('Cannot specify blocked regions in whitelist mode');
    });

    it('should throw an error when trying to create blacklist with allowed regions', async () => {
      await expect(geoRestrictionService.createGeoRestriction('video-123', ['US'], ['CA'], false))
        .rejects
        .toThrow('Cannot specify allowed regions in blacklist mode');
    });
  });

  describe('getGeoRestrictionForVideo', () => {
    it('should get geo restriction for a video', async () => {
      const mockGeoRestriction = {
        id: 'geo-123',
        videoId: 'video-123',
        allowedRegions: ['US', 'CA'],
        blockedRegions: [],
        whitelistMode: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockGeoRestrictionRepository.findByVideoId.mockResolvedValue(mockGeoRestriction);

      const result = await geoRestrictionService.getGeoRestrictionForVideo('video-123');

      expect(result).toEqual(mockGeoRestriction);
      expect(mockGeoRestrictionRepository.findByVideoId).toHaveBeenCalledWith('video-123');
    });

    it('should return null when no geo restriction exists for a video', async () => {
      mockGeoRestrictionRepository.findByVideoId.mockResolvedValue(null);

      const result = await geoRestrictionService.getGeoRestrictionForVideo('video-123');

      expect(result).toBeNull();
      expect(mockGeoRestrictionRepository.findByVideoId).toHaveBeenCalledWith('video-123');
    });
  });

  describe('updateGeoRestriction', () => {
    it('should update a geo restriction', async () => {
      const existingGeoRestriction = {
        id: 'geo-123',
        videoId: 'video-123',
        allowedRegions: ['US'],
        blockedRegions: [],
        whitelistMode: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const updatedGeoRestriction = {
        id: 'geo-123',
        videoId: 'video-123',
        allowedRegions: ['US', 'CA'],
        blockedRegions: [],
        whitelistMode: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockGeoRestrictionRepository.findByVideoId.mockResolvedValue(existingGeoRestriction);
      mockGeoRestrictionRepository.update.mockResolvedValue(updatedGeoRestriction);

      const result = await geoRestrictionService.updateGeoRestriction('video-123', ['US', 'CA'], [], true);

      expect(result).toEqual(updatedGeoRestriction);
      expect(mockGeoRestrictionRepository.findByVideoId).toHaveBeenCalledWith('video-123');
      expect(mockGeoRestrictionRepository.update).toHaveBeenCalledWith('video-123', {
        allowedRegions: ['US', 'CA'],
        blockedRegions: [],
        whitelistMode: true
      });
    });

    it('should throw an error when trying to update to whitelist with blocked regions', async () => {
      const existingGeoRestriction = {
        id: 'geo-123',
        videoId: 'video-123',
        allowedRegions: ['US'],
        blockedRegions: [],
        whitelistMode: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockGeoRestrictionRepository.findByVideoId.mockResolvedValue(existingGeoRestriction);

      await expect(geoRestrictionService.updateGeoRestriction('video-123', undefined, ['CA'], true))
        .rejects
        .toThrow('Cannot specify blocked regions in whitelist mode');
    });

    it('should throw an error when geo restriction does not exist', async () => {
      mockGeoRestrictionRepository.findByVideoId.mockResolvedValue(null);

      await expect(geoRestrictionService.updateGeoRestriction('video-123', ['US'], [], true))
        .rejects
        .toThrow('GeoRestriction not found for video ID: video-123');
    });
  });

  describe('deleteGeoRestriction', () => {
    it('should delete a geo restriction', async () => {
      mockGeoRestrictionRepository.delete.mockResolvedValue(undefined);

      await geoRestrictionService.deleteGeoRestriction('video-123');

      expect(mockGeoRestrictionRepository.delete).toHaveBeenCalledWith('video-123');
    });
  });

  describe('isVideoAccessibleFromRegion', () => {
    it('should return true when there are no geo restrictions', async () => {
      const videoWithoutGeoRestrictions = { ...mockVideo, geoRestrictions: undefined };
      const result = await geoRestrictionService.isVideoAccessibleFromRegion(videoWithoutGeoRestrictions, 'US');
      expect(result).toBe(true);
    });

    it('should return true when region is in allowed list (whitelist mode)', async () => {
      const result = await geoRestrictionService.isVideoAccessibleFromRegion(mockVideo, 'US');
      expect(result).toBe(true);
    });

    it('should return false when region is not in allowed list (whitelist mode)', async () => {
      const result = await geoRestrictionService.isVideoAccessibleFromRegion(mockVideo, 'UK');
      expect(result).toBe(false);
    });

    it('should return false when no allowed regions are specified in whitelist mode', async () => {
      const videoWithNoAllowedRegions = { 
        ...mockVideo, 
        geoRestrictions: { 
          allowedRegions: [], 
          blockedRegions: [], 
          whitelistMode: true 
        } 
      };
      const result = await geoRestrictionService.isVideoAccessibleFromRegion(videoWithNoAllowedRegions, 'US');
      expect(result).toBe(false);
    });

    it('should return true when no blocked regions are specified (blacklist mode)', async () => {
      const videoInBlacklistMode = { 
        ...mockVideo, 
        geoRestrictions: { 
          allowedRegions: [], 
          blockedRegions: [], 
          whitelistMode: false 
        } 
      };
      const result = await geoRestrictionService.isVideoAccessibleFromRegion(videoInBlacklistMode, 'US');
      expect(result).toBe(true);
    });

    it('should return false when region is in blocked list (blacklist mode)', async () => {
      const videoInBlacklistMode = { 
        ...mockVideo, 
        geoRestrictions: { 
          allowedRegions: [], 
          blockedRegions: ['US'], 
          whitelistMode: false 
        } 
      };
      const result = await geoRestrictionService.isVideoAccessibleFromRegion(videoInBlacklistMode, 'US');
      expect(result).toBe(false);
    });

    it('should return true when region is not in blocked list (blacklist mode)', async () => {
      const videoInBlacklistMode = { 
        ...mockVideo, 
        geoRestrictions: { 
          allowedRegions: [], 
          blockedRegions: ['UK'], 
          whitelistMode: false 
        } 
      };
      const result = await geoRestrictionService.isVideoAccessibleFromRegion(videoInBlacklistMode, 'US');
      expect(result).toBe(true);
    });
  });

  describe('getAllGeoRestrictions', () => {
    it('should get all geo restrictions', async () => {
      const mockGeoRestrictions = [
        {
          id: 'geo-123',
          videoId: 'video-123',
          allowedRegions: ['US', 'CA'],
          blockedRegions: [],
          whitelistMode: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'geo-456',
          videoId: 'video-456',
          allowedRegions: [],
          blockedRegions: ['UK'],
          whitelistMode: false,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockGeoRestrictionRepository.findAll.mockResolvedValue(mockGeoRestrictions);

      const result = await geoRestrictionService.getAllGeoRestrictions();

      expect(result).toEqual(mockGeoRestrictions);
      expect(mockGeoRestrictionRepository.findAll).toHaveBeenCalled();
    });
  });
});