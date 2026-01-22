import { GeoRestriction } from '../models/GeoRestriction';

export interface GeoRestrictionRepository {
  create(geoRestriction: Omit<GeoRestriction, 'id' | 'createdAt' | 'updatedAt'>): Promise<GeoRestriction>;
  findByVideoId(videoId: string): Promise<GeoRestriction | null>;
  update(videoId: string, geoRestriction: Partial<GeoRestriction>): Promise<GeoRestriction>;
  delete(videoId: string): Promise<void>;
  findAll(): Promise<GeoRestriction[]>;
  
  // Data retention methods
  deleteRestrictionsOlderThan(cutoffDate: Date): Promise<number>;
}