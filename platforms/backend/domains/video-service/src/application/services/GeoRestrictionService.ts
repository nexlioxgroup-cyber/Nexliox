import { GeoRestriction } from '../../domain/models/GeoRestriction';
import { GeoRestrictionRepository } from '../../domain/repositories/GeoRestrictionRepository';
import { Video } from '../../domain/models/Video';

export interface GeoRestrictionService {
  createGeoRestriction(videoId: string, allowedRegions: string[], blockedRegions: string[], whitelistMode: boolean): Promise<GeoRestriction>;
  getGeoRestrictionForVideo(videoId: string): Promise<GeoRestriction | null>;
  updateGeoRestriction(videoId: string, allowedRegions?: string[], blockedRegions?: string[], whitelistMode?: boolean): Promise<GeoRestriction>;
  deleteGeoRestriction(videoId: string): Promise<void>;
  isVideoAccessibleFromRegion(video: Video, userRegion: string): Promise<boolean>;
  getAllGeoRestrictions(): Promise<GeoRestriction[]>;
}

export class GeoRestrictionServiceImpl implements GeoRestrictionService {
  private geoRestrictionRepository: GeoRestrictionRepository;

  constructor(geoRestrictionRepository: GeoRestrictionRepository) {
    this.geoRestrictionRepository = geoRestrictionRepository;
  }

  async createGeoRestriction(videoId: string, allowedRegions: string[], blockedRegions: string[], whitelistMode: boolean): Promise<GeoRestriction> {
    // Validate that we don't have both allowed and blocked regions in whitelist mode
    if (whitelistMode && blockedRegions.length > 0) {
      throw new Error('Cannot specify blocked regions in whitelist mode');
    }
    
    // Validate that we don't have both allowed and blocked regions in blacklist mode
    if (!whitelistMode && allowedRegions.length > 0) {
      throw new Error('Cannot specify allowed regions in blacklist mode');
    }
    
    const geoRestriction = await this.geoRestrictionRepository.create({
      videoId,
      allowedRegions,
      blockedRegions,
      whitelistMode
    });
    
    return geoRestriction;
  }

  async getGeoRestrictionForVideo(videoId: string): Promise<GeoRestriction | null> {
    return await this.geoRestrictionRepository.findByVideoId(videoId);
  }

  async updateGeoRestriction(videoId: string, allowedRegions?: string[], blockedRegions?: string[], whitelistMode?: boolean): Promise<GeoRestriction> {
    const updateData: Partial<GeoRestriction> = {};
    
    if (allowedRegions !== undefined) {
      updateData.allowedRegions = allowedRegions;
    }
    
    if (blockedRegions !== undefined) {
      updateData.blockedRegions = blockedRegions;
    }
    
    if (whitelistMode !== undefined) {
      updateData.whitelistMode = whitelistMode;
    }
    
    // Validate the update data
    const existingRestriction = await this.geoRestrictionRepository.findByVideoId(videoId);
    if (!existingRestriction) {
      throw new Error(`GeoRestriction not found for video ID: ${videoId}`);
    }
    
    // Apply the updates to validate
    const updatedRestriction = { ...existingRestriction, ...updateData };
    
    // Validate that we don't have both allowed and blocked regions in whitelist mode
    if (updatedRestriction.whitelistMode && updatedRestriction.blockedRegions && updatedRestriction.blockedRegions.length > 0) {
      throw new Error('Cannot specify blocked regions in whitelist mode');
    }
    
    // Validate that we don't have both allowed and blocked regions in blacklist mode
    if (!updatedRestriction.whitelistMode && updatedRestriction.allowedRegions && updatedRestriction.allowedRegions.length > 0) {
      throw new Error('Cannot specify allowed regions in blacklist mode');
    }
    
    return await this.geoRestrictionRepository.update(videoId, updateData);
  }

  async deleteGeoRestriction(videoId: string): Promise<void> {
    await this.geoRestrictionRepository.delete(videoId);
  }

  async isVideoAccessibleFromRegion(video: Video, userRegion: string): Promise<boolean> {
    // If there are no geo-restrictions, the video is accessible
    if (!video.geoRestrictions) {
      return true;
    }
    
    const { allowedRegions, blockedRegions, whitelistMode } = video.geoRestrictions;
    
    // If whitelist mode is enabled, only allowed regions can access
    if (whitelistMode) {
      // If no allowed regions are specified, no one can access (shouldn't happen in practice)
      if (!allowedRegions || allowedRegions.length === 0) {
        return false;
      }
      
      // Check if the user's region is in the allowed list
      return allowedRegions.includes(userRegion);
    } else {
      // Blacklist mode: everyone can access except blocked regions
      // If no blocked regions are specified, everyone can access
      if (!blockedRegions || blockedRegions.length === 0) {
        return true;
      }
      
      // Check if the user's region is in the blocked list
      return !blockedRegions.includes(userRegion);
    }
  }

  async getAllGeoRestrictions(): Promise<GeoRestriction[]> {
    return await this.geoRestrictionRepository.findAll();
  }
}