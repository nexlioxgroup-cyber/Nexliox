import { Video } from './Video';

export interface ScheduledVideo extends Omit<Video, 'status'> {
  scheduledAt: Date;
  status: 'processing' | 'published' | 'blocked' | 'deleted' | 'scheduled' | 'cancelled';
  idempotencyToken: string;
}