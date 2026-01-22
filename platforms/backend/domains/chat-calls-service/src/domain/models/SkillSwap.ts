export interface SkillSwapSession {
  id: string;
  hostId: string;
  title: string;
  description?: string;
  startsAt: string; // ISO
  durationMinutes: number;
  priceCents?: number;
  participantsLimit?: number;
  participants: string[];
  status: 'scheduled' | 'cancelled' | 'completed';
  createdAt: string;
}