import { Pool, QueryResult } from 'pg';
import { RSVPRepositoryImpl } from '../../../../src/infrastructure/repositories/RSVPRepositoryImpl';
import { RSVP, RSVPStatus } from '../../../../src/domain/models/RSVP';

// Mock the pg module
jest.mock('pg', () => {
  const mPool = {
    query: jest.fn(),
  };
  return { Pool: jest.fn(() => mPool) };
});

describe('RSVPRepositoryImpl', () => {
  let rsvpRepository: RSVPRepositoryImpl;
  let mockDb: any;

  beforeEach(() => {
    mockDb = new Pool();
    rsvpRepository = new RSVPRepositoryImpl(mockDb);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should return an RSVP when found', async () => {
      const mockRSVP = {
        id: '123',
        event_id: '456',
        user_id: '789',
        status: 'confirmed',
        expires_at: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      };

      const mockResult: QueryResult = {
        rows: [mockRSVP],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await rsvpRepository.findById('123');

      expect(result).toEqual({
        id: '123',
        eventId: '456',
        userId: '789',
        status: 'confirmed',
        expiresAt: mockRSVP.expires_at,
        createdAt: mockRSVP.created_at,
        updatedAt: mockRSVP.updated_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, event_id, user_id'),
        ['123']
      );
    });

    it('should return null when RSVP not found', async () => {
      const mockResult: QueryResult = {
        rows: [],
        rowCount: 0,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await rsvpRepository.findById('123');

      expect(result).toBeNull();
    });
  });

  describe('findByEventAndUser', () => {
    it('should return an RSVP when found', async () => {
      const mockRSVP = {
        id: '123',
        event_id: '456',
        user_id: '789',
        status: 'confirmed',
        expires_at: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      };

      const mockResult: QueryResult = {
        rows: [mockRSVP],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await rsvpRepository.findByEventAndUser('456', '789');

      expect(result).toEqual({
        id: '123',
        eventId: '456',
        userId: '789',
        status: 'confirmed',
        expiresAt: mockRSVP.expires_at,
        createdAt: mockRSVP.created_at,
        updatedAt: mockRSVP.updated_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, event_id, user_id'),
        ['456', '789']
      );
    });

    it('should return null when RSVP not found', async () => {
      const mockResult: QueryResult = {
        rows: [],
        rowCount: 0,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await rsvpRepository.findByEventAndUser('456', '789');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create and return an RSVP', async () => {
      const rsvpInput = {
        eventId: '456',
        userId: '789',
        status: RSVPStatus.CONFIRMED,
        expiresAt: new Date()
      };

      const mockRSVP = {
        id: '123',
        event_id: '456',
        user_id: '789',
        status: 'confirmed',
        expires_at: rsvpInput.expiresAt,
        created_at: new Date(),
        updated_at: new Date()
      };

      const mockResult: QueryResult = {
        rows: [mockRSVP],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await rsvpRepository.create(rsvpInput);

      expect(result).toEqual({
        id: '123',
        eventId: '456',
        userId: '789',
        status: 'confirmed',
        expiresAt: rsvpInput.expiresAt,
        createdAt: mockRSVP.created_at,
        updatedAt: mockRSVP.updated_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO rsvps'),
        [
          '456',
          '789',
          'confirmed',
          rsvpInput.expiresAt
        ]
      );
    });
  });

  describe('update', () => {
    it('should update and return an RSVP', async () => {
      const rsvpUpdate = {
        status: RSVPStatus.CANCELLED
      };

      const mockRSVP = {
        id: '123',
        event_id: '456',
        user_id: '789',
        status: 'cancelled',
        expires_at: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      };

      const mockResult: QueryResult = {
        rows: [mockRSVP],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await rsvpRepository.update('123', rsvpUpdate);

      expect(result).toEqual({
        id: '123',
        eventId: '456',
        userId: '789',
        status: 'cancelled',
        expiresAt: mockRSVP.expires_at,
        createdAt: mockRSVP.created_at,
        updatedAt: mockRSVP.updated_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE rsvps'),
        ['cancelled', '123']
      );
    });

    it('should throw an error when no fields to update', async () => {
      await expect(rsvpRepository.update('123', {}))
        .rejects
        .toThrow('No fields to update');
    });
  });

  describe('delete', () => {
    it('should delete an RSVP and return true', async () => {
      const mockResult: QueryResult = {
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await rsvpRepository.delete('123');

      expect(result).toBe(true);
      expect(mockDb.query).toHaveBeenCalledWith(
        'DELETE FROM rsvps WHERE id = $1',
        ['123']
      );
    });

    it('should return false when RSVP not found', async () => {
      const mockResult: QueryResult = {
        rowCount: 0,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await rsvpRepository.delete('123');

      expect(result).toBe(false);
    });
  });
});