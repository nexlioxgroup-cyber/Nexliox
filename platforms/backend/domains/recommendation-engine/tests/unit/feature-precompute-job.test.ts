import { FeaturePrecomputeJob } from '../../src/background-jobs/FeaturePrecomputeJob';
import { Pool } from 'pg';
import { RedisClientType } from 'redis';

// Mock dependencies
const mockDb = {
  query: jest.fn()
} as any;

const mockRedis = {
  setEx: jest.fn()
} as any;

describe('FeaturePrecomputeJob', () => {
  let featurePrecomputeJob: FeaturePrecomputeJob;

  beforeEach(() => {
    jest.clearAllMocks();
    featurePrecomputeJob = new FeaturePrecomputeJob(mockDb, mockRedis);
  });

  describe('run', () => {
    it('should execute all steps successfully', async () => {
      // Mock all database queries
      mockDb.query.mockResolvedValue({ rows: [] });
      mockRedis.setEx.mockResolvedValue('OK');

      await expect(featurePrecomputeJob.run()).resolves.not.toThrow();

      // Verify all methods were called
      expect(mockDb.query).toHaveBeenCalledTimes(4);
      expect(mockRedis.setEx).toHaveBeenCalled();
    });

    it('should handle errors gracefully', async () => {
      // Mock a database error
      mockDb.query.mockRejectedValue(new Error('Database error'));

      await expect(featurePrecomputeJob.run()).rejects.toThrow('Database error');
    });
  });

  describe('computeUserPreferenceFeatures', () => {
    it('should compute user preference features correctly', () => {
      const interactions = [
        { interaction_type: 'view' },
        { interaction_type: 'like' },
        { interaction_type: 'share' },
        { interaction_type: 'comment' }
      ];

      const features = (featurePrecomputeJob as any).computeUserPreferenceFeatures(interactions);

      expect(features).toHaveProperty('categories');
      expect(features).toHaveProperty('tags');
      expect(features).toHaveProperty('interactionCount', 4);
      expect(features).toHaveProperty('recencyScore');
    });

    it('should handle empty interactions', () => {
      const interactions: any[] = [];

      const features = (featurePrecomputeJob as any).computeUserPreferenceFeatures(interactions);

      expect(features).toHaveProperty('categories');
      expect(features).toHaveProperty('tags');
      expect(features).toHaveProperty('interactionCount', 0);
      expect(features).toHaveProperty('recencyScore', 0);
    });
  });

  describe('calculateRecencyScore', () => {
    it('should calculate recency score correctly', () => {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      const interactions = [
        { timestamp: oneHourAgo.toISOString() }
      ];

      const score = (featurePrecomputeJob as any).calculateRecencyScore(interactions);

      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(1);
    });

    it('should return 0 for empty interactions', () => {
      const interactions: any[] = [];

      const score = (featurePrecomputeJob as any).calculateRecencyScore(interactions);

      expect(score).toBe(0);
    });
  });

  describe('calculateFreshnessScore', () => {
    it('should calculate freshness score correctly', () => {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

      const score = (featurePrecomputeJob as any).calculateFreshnessScore(oneHourAgo);

      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(1);
    });
  });
});