import { RSVPServiceImpl } from '../../../../src/application/services/RSVPServiceImpl';
import { RSVP, RSVPStatus } from '../../../../src/domain/models/RSVP';
import { RSVPRepository } from '../../../../src/domain/repositories/RSVPRepository';

describe('RSVPServiceImpl', () => {
  let rsvpService: RSVPServiceImpl;
  let mockRSVPRepository: jest.Mocked<RSVPRepository>;

  beforeEach(() => {
    // Create a mock repository
    mockRSVPRepository = {
      findById: jest.fn(),
      findByEventId: jest.fn(),
      findByUserId: jest.fn(),
      findByStatus: jest.fn(),
      findByEventAndUser: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn()
    };

    rsvpService = new RSVPServiceImpl(mockRSVPRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getRSVP', () => {
    it('should return an RSVP when found', async () => {
      const mockRSVP: RSVP = {
        id: '123',
        eventId: '456',
        userId: '789',
        status: RSVPStatus.CONFIRMED,
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRSVPRepository.findById.mockResolvedValue(mockRSVP);

      const result = await rsvpService.getRSVP('123');

      expect(result).toEqual(mockRSVP);
      expect(mockRSVPRepository.findById).toHaveBeenCalledWith('123');
    });

    it('should return null when RSVP not found', async () => {
      mockRSVPRepository.findById.mockResolvedValue(null);

      const result = await rsvpService.getRSVP('123');

      expect(result).toBeNull();
      expect(mockRSVPRepository.findById).toHaveBeenCalledWith('123');
    });
  });

  describe('getRSVPByEventAndUser', () => {
    it('should return an RSVP when found by event and user', async () => {
      const mockRSVP: RSVP = {
        id: '123',
        eventId: '456',
        userId: '789',
        status: RSVPStatus.CONFIRMED,
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRSVPRepository.findByEventAndUser.mockResolvedValue(mockRSVP);

      const result = await rsvpService.getRSVPByEventAndUser('456', '789');

      expect(result).toEqual(mockRSVP);
      expect(mockRSVPRepository.findByEventAndUser).toHaveBeenCalledWith('456', '789');
    });

    it('should return null when RSVP not found by event and user', async () => {
      mockRSVPRepository.findByEventAndUser.mockResolvedValue(null);

      const result = await rsvpService.getRSVPByEventAndUser('456', '789');

      expect(result).toBeNull();
      expect(mockRSVPRepository.findByEventAndUser).toHaveBeenCalledWith('456', '789');
    });
  });

  describe('createRSVP', () => {
    it('should create and return an RSVP', async () => {
      const rsvpInput = {
        eventId: '456',
        userId: '789',
        status: RSVPStatus.PENDING,
        expiresAt: new Date()
      };

      const mockRSVP: RSVP = {
        id: '123',
        ...rsvpInput,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRSVPRepository.create.mockResolvedValue(mockRSVP);

      const result = await rsvpService.createRSVP(rsvpInput);

      expect(result).toEqual(mockRSVP);
      expect(mockRSVPRepository.create).toHaveBeenCalledWith(rsvpInput);
    });
  });

  describe('updateRSVP', () => {
    it('should update and return an RSVP', async () => {
      const rsvpUpdate = {
        status: RSVPStatus.CONFIRMED
      };

      const mockRSVP: RSVP = {
        id: '123',
        eventId: '456',
        userId: '789',
        status: RSVPStatus.CONFIRMED,
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRSVPRepository.update.mockResolvedValue(mockRSVP);

      const result = await rsvpService.updateRSVP('123', rsvpUpdate);

      expect(result).toEqual(mockRSVP);
      expect(mockRSVPRepository.update).toHaveBeenCalledWith('123', rsvpUpdate);
    });
  });

  describe('deleteRSVP', () => {
    it('should delete an RSVP and return true', async () => {
      mockRSVPRepository.delete.mockResolvedValue(true);

      const result = await rsvpService.deleteRSVP('123');

      expect(result).toBe(true);
      expect(mockRSVPRepository.delete).toHaveBeenCalledWith('123');
    });

    it('should return false when RSVP not found', async () => {
      mockRSVPRepository.delete.mockResolvedValue(false);

      const result = await rsvpService.deleteRSVP('123');

      expect(result).toBe(false);
      expect(mockRSVPRepository.delete).toHaveBeenCalledWith('123');
    });
  });

  describe('confirmRSVP', () => {
    it('should confirm an RSVP and return it', async () => {
      const mockRSVP: RSVP = {
        id: '123',
        eventId: '456',
        userId: '789',
        status: RSVPStatus.CONFIRMED,
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRSVPRepository.update.mockResolvedValue(mockRSVP);

      const result = await rsvpService.confirmRSVP('123');

      expect(result).toEqual(mockRSVP);
      expect(mockRSVPRepository.update).toHaveBeenCalledWith('123', { status: RSVPStatus.CONFIRMED });
    });
  });

  describe('cancelRSVP', () => {
    it('should cancel an RSVP and return it', async () => {
      const mockRSVP: RSVP = {
        id: '123',
        eventId: '456',
        userId: '789',
        status: RSVPStatus.CANCELLED,
        expiresAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRSVPRepository.update.mockResolvedValue(mockRSVP);

      const result = await rsvpService.cancelRSVP('123');

      expect(result).toEqual(mockRSVP);
      expect(mockRSVPRepository.update).toHaveBeenCalledWith('123', { status: RSVPStatus.CANCELLED });
    });
  });
});