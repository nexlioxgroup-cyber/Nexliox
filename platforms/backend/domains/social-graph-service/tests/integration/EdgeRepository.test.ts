import { Pool } from 'pg';
import { PostgreSQLEdgeRepository } from '../../src/infrastructure/repositories/PostgreSQLEdgeRepository';
import { Edge } from '../../src/domain/models/Edge';

// Mock database pool
const mockQuery = jest.fn();
const mockDbPool = {
  query: mockQuery
} as unknown as Pool;

describe('PostgreSQLEdgeRepository', () => {
  let edgeRepository: PostgreSQLEdgeRepository;

  beforeEach(() => {
    edgeRepository = new PostgreSQLEdgeRepository(mockDbPool);
    mockQuery.mockClear();
  });

  describe('create', () => {
    it('should create a new edge', async () => {
      const edgeData = {
        fromUserId: 'user1',
        toUserId: 'user2',
        type: 'follow' as const,
        metadata: {}
      };

      const mockResult = {
        rows: [{
          id: 'edge1',
          from_user_id: 'user1',
          to_user_id: 'user2',
          type: 'follow',
          metadata: {},
          created_at: new Date(),
          updated_at: new Date()
        }]
      };

      mockQuery.mockResolvedValue(mockResult);

      const result = await edgeRepository.create(edgeData);

      expect(result).toBeDefined();
      expect(result.fromUserId).toBe('user1');
      expect(result.toUserId).toBe('user2');
      expect(result.type).toBe('follow');
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findByUsers', () => {
    it('should find an edge by users', async () => {
      const mockResult = {
        rows: [{
          id: 'edge1',
          from_user_id: 'user1',
          to_user_id: 'user2',
          type: 'follow',
          metadata: {},
          created_at: new Date(),
          updated_at: new Date()
        }]
      };

      mockQuery.mockResolvedValue(mockResult);

      const result = await edgeRepository.findByUsers('user1', 'user2');

      expect(result).toBeDefined();
      expect(result?.fromUserId).toBe('user1');
      expect(result?.toUserId).toBe('user2');
      expect(result?.type).toBe('follow');
    });

    it('should return null if no edge is found', async () => {
      const mockResult = {
        rows: []
      };

      mockQuery.mockResolvedValue(mockResult);

      const result = await edgeRepository.findByUsers('user1', 'user2');

      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete an edge', async () => {
      const mockResult = {
        rowCount: 1
      };

      mockQuery.mockResolvedValue(mockResult);

      await expect(edgeRepository.delete('edge1')).resolves.not.toThrow();

      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('getRecentFollowing', () => {
    it('should retrieve recent following edges', async () => {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours ago
      const mockResult = {
        rows: [{
          id: 'edge1',
          from_user_id: 'user1',
          to_user_id: 'user2',
          type: 'follow',
          metadata: {},
          created_at: new Date(),
          updated_at: new Date()
        }]
      };

      mockQuery.mockResolvedValue(mockResult);

      const result = await edgeRepository.getRecentFollowing('user1', since);

      expect(result).toHaveLength(1);
      expect(result[0].fromUserId).toBe('user1');
      expect(result[0].toUserId).toBe('user2');
      expect(result[0].type).toBe('follow');
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should return empty array when no recent following edges are found', async () => {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours ago
      const mockResult = {
        rows: []
      };

      mockQuery.mockResolvedValue(mockResult);

      const result = await edgeRepository.getRecentFollowing('user1', since);

      expect(result).toHaveLength(0);
    });
  });
});