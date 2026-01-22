// Video model
export interface Video {
  id: string;
  userId: string;
  userPersonaId: string;
  title: string;
  description: string;
  originalVideoUrl: string;
  processedVideoUrls: { [quality: string]: string }; // e.g., { '1080p': 'url', '720p': 'url' }
  thumbnailUrls: string[];
  duration: number; // in seconds
  size: number; // in bytes
  width: number;
  height: number;
  format: string;
  bitrate: number;
  fps: number;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
  privacy: 'public' | 'friends' | 'persona_only' | 'private';
  allowComments: boolean;
  allowDownloads: boolean;
  allowSharing: boolean;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  isProcessed: boolean;
  processingStatus: 'uploaded' | 'processing' | 'processed' | 'failed';
  processingError?: string;
  tags: string[];
  category?: string;
}

// Video processing job model
export interface VideoProcessingJob {
  id: string;
  videoId: string;
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number; // 0-100 percentage
  taskType: 'transcode' | 'thumbnail' | 'analyze' | 'watermark' | 'optimize';
  parameters: Record<string, any>; // Processing parameters
  startedAt?: Date;
  completedAt?: Date;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Video view model
export interface VideoView {
  id: string;
  videoId: string;
  userId?: string; // Anonymous viewers may not have userId
  deviceId?: string;
  sessionId: string;
  watchedDuration: number; // in seconds
  totalDuration: number; // in seconds
  progress: number; // percentage
  isCompleted: boolean;
  ipAddress?: string;
  userAgent?: string;
  country?: string;
  city?: string;
  createdAt: Date;
}

// Video engagement model
export interface VideoEngagement {
  id: string;
  videoId: string;
  userId: string;
  engagementType: 'view' | 'like' | 'dislike' | 'comment' | 'share' | 'save' | 'watch_time';
  value?: number; // For watch_time, this would be seconds watched
  createdAt: Date;
}