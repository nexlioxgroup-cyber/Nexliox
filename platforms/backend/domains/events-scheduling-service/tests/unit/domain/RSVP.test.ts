import { RSVPStatus, RSVP } from '../../../src/domain/models/RSVP';

describe('RSVP Domain Model', () => {
  describe('RSVPStatus Enum', () => {
    it('should have correct values', () => {
      expect(RSVPStatus.PENDING).toBe('pending');
      expect(RSVPStatus.CONFIRMED).toBe('confirmed');
      expect(RSVPStatus.CANCELLED).toBe('cancelled');
    });
  });

  describe('RSVP Interface', () => {
    it('should define required properties', () => {
      const rsvp: RSVP = {
        id: '123',
        eventId: '456',
        userId: '789',
        status: RSVPStatus.PENDING,
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      expect(rsvp).toBeDefined();
      expect(rsvp.id).toBe('123');
      expect(rsvp.eventId).toBe('456');
      expect(rsvp.userId).toBe('789');
      expect(rsvp.status).toBe(RSVPStatus.PENDING);
    });
  });
});