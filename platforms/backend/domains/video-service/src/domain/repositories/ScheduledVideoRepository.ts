import { ScheduledVideo } from '../models/ScheduledVideo';

export interface ScheduledVideoRepository {
  create(video: Omit<ScheduledVideo, 'id'>): Promise<ScheduledVideo>;
  findById(id: string): Promise<ScheduledVideo | null>;
  findByIdempotencyToken(idempotencyToken: string): Promise<ScheduledVideo | null>;
  findByUserId(userId: string, limit: number, offset: number): Promise<ScheduledVideo[]>;
  findScheduledBefore(date: Date): Promise<ScheduledVideo[]>;
  update(id: string, updates: Partial<ScheduledVideo>): Promise<ScheduledVideo>;
  delete(id: string): Promise<void>;
  cancel(id: string): Promise<ScheduledVideo>;
}