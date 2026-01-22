import { RSVP, RSVPStatus } from '../../domain/models/RSVP';

export interface RSVPService {
  getRSVP(id: string): Promise<RSVP | null>;
  getRSVPsByEvent(eventId: string): Promise<RSVP[]>;
  getRSVPsByUser(userId: string): Promise<RSVP[]>;
  getRSVPsByStatus(status: RSVPStatus): Promise<RSVP[]>;
  getRSVPByEventAndUser(eventId: string, userId: string): Promise<RSVP | null>;
  createRSVP(rsvp: Omit<RSVP, 'id' | 'createdAt' | 'updatedAt'>): Promise<RSVP>;
  updateRSVP(id: string, rsvp: Partial<RSVP>): Promise<RSVP>;
  deleteRSVP(id: string): Promise<boolean>;
  confirmRSVP(id: string): Promise<RSVP>;
  cancelRSVP(id: string): Promise<RSVP>;
}