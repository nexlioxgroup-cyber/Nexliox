import { RSVP, RSVPStatus } from '../models/RSVP';

export interface RSVPRepository {
  findById(id: string): Promise<RSVP | null>;
  findByEventId(eventId: string): Promise<RSVP[]>;
  findByUserId(userId: string): Promise<RSVP[]>;
  findByStatus(status: RSVPStatus): Promise<RSVP[]>;
  findByEventAndUser(eventId: string, userId: string): Promise<RSVP | null>;
  create(rsvp: Omit<RSVP, 'id' | 'createdAt' | 'updatedAt'>): Promise<RSVP>;
  update(id: string, rsvp: Partial<RSVP>): Promise<RSVP>;
  delete(id: string): Promise<boolean>;
}