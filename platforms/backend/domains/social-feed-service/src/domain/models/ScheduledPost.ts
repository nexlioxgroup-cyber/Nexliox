import { Post } from './Post';

export interface ScheduledPost extends Post {
  scheduledAt: Date;
  status: 'scheduled' | 'published' | 'cancelled';
  idempotencyToken: string;
}