export type RoomType = 'time-bound' | 'debate' | 'cowatch' | 'hangout' | 'skill-swap' | 'other';

export interface Room {
  id: string;
  name?: string;
  hostId: string;
  type: RoomType;
  conversationId?: string;
  participants: string[]; // user IDs
  expiresAt?: Date | null;
  active: boolean;
  metadata?: any;
  isOneTap?: boolean;
  latitude?: number | null;
  longitude?: number | null;
  radius?: number | null; // meters
  createdAt: Date;
}
