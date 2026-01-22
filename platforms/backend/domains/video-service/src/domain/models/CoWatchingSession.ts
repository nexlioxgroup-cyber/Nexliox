export interface CoWatchingSession {
  id: string;
  videoId: string;
  hostUserId: string;
  participants: string[];
  maxParticipants: number;
  duration: number; // in milliseconds
  createdAt: Date;
  expiresAt: Date;
  isPlaying: boolean;
  playbackPosition: number; // in seconds
  isMuted: boolean;
}