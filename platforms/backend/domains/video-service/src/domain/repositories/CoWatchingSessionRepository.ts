import { CoWatchingSession } from '../models/CoWatchingSession';

export interface CoWatchingSessionRepository {
  create(session: CoWatchingSession): Promise<CoWatchingSession>;
  findById(id: string): Promise<CoWatchingSession | null>;
  update(id: string, updates: Partial<CoWatchingSession>): Promise<CoWatchingSession>;
  delete(id: string): Promise<void>;
  findByVideoId(videoId: string): Promise<CoWatchingSession[]>;
  findByUserId(userId: string): Promise<CoWatchingSession[]>;
  addParticipant(sessionId: string, userId: string): Promise<CoWatchingSession>;
  removeParticipant(sessionId: string, userId: string): Promise<CoWatchingSession>;
  updatePlayback(sessionId: string, isPlaying: boolean, playbackPosition: number): Promise<CoWatchingSession>;
}