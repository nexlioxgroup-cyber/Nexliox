export interface VideoView {
  id: string;
  videoId: string;
  userId: string;
  playbackPosition: number;
  viewportFraction: number;
  counted: boolean;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}