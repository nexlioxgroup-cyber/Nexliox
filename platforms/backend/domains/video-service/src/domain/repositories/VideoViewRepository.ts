import { VideoView } from '../models/VideoView';

export interface VideoViewRepository {
  create(view: VideoView): Promise<VideoView>;
  findById(id: string): Promise<VideoView | null>;
  findByVideoId(videoId: string, limit: number, offset: number): Promise<VideoView[]>;
  findByUserId(userId: string, limit: number, offset: number): Promise<VideoView[]>;
  delete(id: string): Promise<void>;
  
  // Analytics methods
  getViewCount(videoId: string): Promise<number>;
  getCreditedViewCount(videoId: string): Promise<number>;
  
  // Fraud detection methods
  findRecentViews(since: Date): Promise<VideoView[]>;
}