import { Video } from '../models/Video';

export interface VideoRepository {
  create(video: Video): Promise<Video>;
  findById(id: string): Promise<Video | null>;
  findByUserId(userId: string, limit: number, offset: number): Promise<Video[]>;
  update(id: string, updates: Partial<Video>): Promise<Video>;
  delete(id: string): Promise<void>;
  updateViewCounts(videoId: string, total: number, credited: number): Promise<void>;
  
  // Data retention methods
  deleteVideosOlderThan(cutoffDate: Date): Promise<number>;
  anonymizeVideosOlderThan(cutoffDate: Date): Promise<number>;
  archiveVideosOlderThan(cutoffDate: Date): Promise<number>;
  
  // Asset generation methods
  findVideosNeedingAssets(since: Date): Promise<Video[]>;
  
  // AI analysis methods
  findVideosNeedingAnalysis(since: Date): Promise<Video[]>;
  findVideosNeedingCaptioning(since: Date): Promise<Video[]>;
  
  // DRM methods
  findVideosNeedingDRM(since: Date): Promise<Video[]>;
}