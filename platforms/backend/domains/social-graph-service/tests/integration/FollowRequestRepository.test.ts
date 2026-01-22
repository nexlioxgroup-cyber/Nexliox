import { Pool } from 'pg';
import { PostgreSQLFollowRequestRepository } from '../../src/infrastructure/repositories/PostgreSQLFollowRequestRepository';
import { FollowRequest } from '../../src/domain/models/FollowRequest';

// Mock database pool
const mockQuery = jest.fn();
const mockDbPool = {
  query: mockQuery
} as unknown as Pool;

describe('PostgreSQLFollowRequestRepository', () => {
  let followRequestRepository: PostgreSQLFollowRequestRepository;

  beforeEach(() => {
    followRequestRepository = new PostgreSQLFollowRequestRepository(mockDbPool);
    mockQuery.mockClear();
  });

  describe('getRecentRequests', () => {
    it('should retrieve recent follow requests', async () => {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours ago
      const mockResult = {
        rows: [{
          id: 'request1',
          from_user_id: 'user1',
          to_user_id: 'user2',
          status: 'pending',
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          created_at: new Date(),
          updated_at: new Date()
        }]
      };

      mockQuery.mockResolvedValue(mockResult);

      const result = await followRequestRepository.getRecentRequests('user1', since);

      expect(result).toHaveLength(1);
      expect(result[0].fromUserId).toBe('user1');
      expect(result[0].toUserId).toBe('user2');
      expect(result[0].status).toBe('pending');
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should return empty array when no recent requests are found', async () => {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours ago
      const mockResult = {
        rows: []
      };

      mockQuery.mockResolvedValue(mockResult);

      const result = await followRequestRepository.getRecentRequests('user1', since);

      expect(result).toHaveLength(0);
    });
  });
});