import { DataIngestionJob } from '../../src/background-jobs/DataIngestionJob';
import { Pool } from 'pg';
import { RedisClientType } from 'redis';
import { ClickHouseAnalyticsClient } from '../../src/infrastructure/analytics/ClickHouseClient';

// Mock dependencies
const mockDb = {
  query: jest.fn()
} as any;

const mockRedis = {
  setEx: jest.fn()
} as any;

const mockClickHouse = {
  query: jest.fn()
} as any;

describe('DataIngestionJob', () => {
  let dataIngestionJob: DataIngestionJob;

  beforeEach(() => {
    jest.clearAllMocks();
    dataIngestionJob = new DataIngestionJob(mockDb, mockRedis, mockClickHouse);
  });

  describe('run', () => {
    it('should execute all steps successfully', async () => {
      // Mock all methods
      (mockClickHouse.query as jest.Mock).mockResolvedValue([]);
      (mockDb.query as jest.Mock)
        .mockResolvedValueOnce({ rows: [] }) // fetchUserInteractions fallback
        .mockResolvedValueOnce({ rows: [] }); // updateUserPreferences

      await expect(dataIngestionJob.run()).resolves.not.toThrow();

      // Verify methods were called
      expect(mockClickHouse.query).toHaveBeenCalled();
      expect(mockDb.query).toHaveBeenCalled();
    });

    it('should handle errors gracefully', async () => {
      // Mock a query error
      (mockClickHouse.query as jest.Mock).mockRejectedValue(new Error('Query error'));

      await expect(dataIngestionJob.run()).rejects.toThrow('Query error');
    });
  });

  describe('fetchUserInteractions', () => {
    it('should fetch interactions from ClickHouse successfully', async () => {
      const mockInteractions = [
        { user_id: 'user1', content_item_id: 'item1', interaction_type: 'view', timestamp: '2023-01-01T00:00:00Z' }
      ];

      (mockClickHouse.query as jest.Mock).mockResolvedValue(mockInteractions);

      const result = await (dataIngestionJob as any).fetchUserInteractions();

      expect(result).toEqual(mockInteractions);
    });

    it('should fallback to database when ClickHouse fails', async () => {
      const mockDbInteractions = [
        { user_id: 'user1', content_item_id: 'item1', interaction_type: 'view', created_at: '2023-01-01T00:00:00Z' }
      ];

      (mockClickHouse.query as jest.Mock).mockRejectedValue(new Error('ClickHouse error'));
      (mockDb.query as jest.Mock).mockResolvedValue({ rows: mockDbInteractions });

      const result = await (dataIngestionJob as any).fetchUserInteractions();

      expect(result).toEqual(mockDbInteractions);
    });
  });

  describe('cleanInteractions', () => {
    it('should remove duplicates and invalid entries', () => {
      const interactions = [
        { user_id: 'user1', content_item_id: 'item1', interaction_type: 'view', timestamp: '2023-01-01T00:00:00Z' },
        { user_id: 'user1', content_item_id: 'item1', interaction_type: 'view', timestamp: '2023-01-01T00:00:00Z' }, // duplicate
        { user_id: 'user2', content_item_id: 'item2', interaction_type: 'like', timestamp: '2023-01-01T00:00:00Z' },
        { user_id: '', content_item_id: 'item3', interaction_type: 'view', timestamp: '2023-01-01T00:00:00Z' } // invalid
      ];

      const result = (dataIngestionJob as any).cleanInteractions(interactions);

      expect(result).toHaveLength(2);
      expect(result[0].user_id).toBe('user1');
      expect(result[1].user_id).toBe('user2');
    });

    it('should handle empty interactions', () => {
      const interactions: any[] = [];

      const result = (dataIngestionJob as any).cleanInteractions(interactions);

      expect(result).toHaveLength(0);
    });
  });

  describe('calculatePreferenceWeights', () => {
    it('should calculate preference weights correctly', async () => {
      const interactions = [
        { content_item_id: 'item1', interaction_type: 'view' },
        { content_item_id: 'item2', interaction_type: 'like' },
        { content_item_id: 'item3', interaction_type: 'share' }
      ];

      (mockDb.query as jest.Mock).mockResolvedValue({ rows: [{ category: 'technology' }] });

      const result = await (dataIngestionJob as any).calculatePreferenceWeights(interactions);

      expect(result).toHaveProperty('technology');
      expect(result.technology).toBeGreaterThan(0);
    });

    it('should handle database errors gracefully', async () => {
      const interactions = [
        { content_item_id: 'item1', interaction_type: 'view' }
      ];

      (mockDb.query as jest.Mock).mockRejectedValue(new Error('Database error'));

      const result = await (dataIngestionJob as any).calculatePreferenceWeights(interactions);

      expect(result).toHaveProperty('default');
      expect(result.default).toBe(1);
    });
  });

  describe('storeTrainingData', () => {
    it('should store training data successfully', async () => {
      const interactions = [
        { user_id: 'user1', content_item_id: 'item1', interaction_type: 'view', timestamp: '2023-01-01T00:00:00Z' }
      ];

      (mockClickHouse.query as jest.Mock).mockResolvedValue([]);

      await expect((dataIngestionJob as any).storeTrainingData(interactions)).resolves.not.toThrow();

      expect(mockClickHouse.query).toHaveBeenCalled();
    });

    it('should handle ClickHouse errors gracefully', async () => {
      const interactions = [
        { user_id: 'user1', content_item_id: 'item1', interaction_type: 'view', timestamp: '2023-01-01T00:00:00Z' }
      ];

      (mockClickHouse.query as jest.Mock).mockRejectedValue(new Error('ClickHouse error'));

      // Should not throw in test environment
      await expect((dataIngestionJob as any).storeTrainingData(interactions)).resolves.not.toThrow();
    });
  });
});