export enum RSVPStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled'
}

export interface RSVP {
  id: string;
  eventId: string;
  userId: string;
  status: RSVPStatus;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}