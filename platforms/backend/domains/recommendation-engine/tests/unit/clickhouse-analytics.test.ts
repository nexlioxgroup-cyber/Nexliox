import { ClickHouseAnalyticsClient } from '../../src/infrastructure/analytics/ClickHouseClient';
import { createClient } from '@clickhouse/client';

// Mock the ClickHouse client
jest.mock('@clickhouse/client');

const mockedCreateClient = createClient as jest.MockedFunction<typeof createClient>;
const mockedClient = {
  insert: jest.fn(),
  query: jest.fn(),
  close: jest.fn()
};

describe('ClickHouse Analytics Integration', () => {
  let clickHouseClient: ClickHouseAnalyticsClient;

  beforeEach(() => {
    mockedCreateClient.mockReturnValue(mockedClient as any);
    clickHouseClient = new ClickHouseAnalyticsClient();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('recordFeedback', () => {
    it('should successfully record feedback in ClickHouse', async () => {
      const feedback = {
        recommendation_id: 'rec123',
        candidate_id: 'item1',
        feedback: 'like',
        timestamp: new Date().toISOString(),
        user_id: 'user123'
      };

      mockedClient.insert.mockResolvedValue(undefined as any);

      await expect(clickHouseClient.recordFeedback(feedback)).resolves.not.toThrow();

      expect(mockedClient.insert).toHaveBeenCalledWith({
        table: 'recommendation_feedback',
        values: [feedback],
        format: 'JSONEachRow'
      });
    });

    it('should handle feedback recording errors gracefully', async () => {
      const feedback = {
        recommendation_id: 'rec123',
        candidate_id: 'item1',
        feedback: 'like',
        timestamp: new Date().toISOString(),
        user_id: 'user123'
      };

      mockedClient.insert.mockRejectedValue(new Error('Database connection failed'));

      await expect(clickHouseClient.recordFeedback(feedback))
        .rejects
        .toThrow('Database connection failed');
    });
  });

  describe('recordImpression', () => {
    it('should successfully record impression in ClickHouse', async () => {
      const impression = {
        recommendation_id: 'rec123',
        user_id: 'user123',
        candidates_count: 5,
        context: JSON.stringify({ source: 'homepage' }),
        timestamp: new Date().toISOString()
      };

      mockedClient.insert.mockResolvedValue(undefined as any);

      await expect(clickHouseClient.recordImpression(impression)).resolves.not.toThrow();

      expect(mockedClient.insert).toHaveBeenCalledWith({
        table: 'recommendation_impressions',
        values: [impression],
        format: 'JSONEachRow'
      });
    });
  });

  describe('recordRecommendationServed', () => {
    it('should successfully record recommendation served event', async () => {
      const servedData = {
        recommendation_id: 'rec123',
        user_id: 'user123',
        served_at: new Date().toISOString(),
        candidates_count: 5,
        context: JSON.stringify({ source: 'homepage' }),
        timestamp: new Date().toISOString()
      };

      mockedClient.insert.mockResolvedValue(undefined as any);

      await expect(clickHouseClient.recordRecommendationServed(servedData)).resolves.not.toThrow();

      expect(mockedClient.insert).toHaveBeenCalledWith({
        table: 'recommendation_served',
        values: [servedData],
        format: 'JSONEachRow'
      });
    });
  });

  describe('recordModelMetrics', () => {
    it('should successfully record model metrics', async () => {
      const metrics = {
        recommendation_id: 'rec123',
        model_version: 'v1.2.3',
        candidates_count: 5,
        timestamp: new Date().toISOString()
      };

      mockedClient.insert.mockResolvedValue(undefined as any);

      await expect(clickHouseClient.recordModelMetrics(metrics)).resolves.not.toThrow();

      expect(mockedClient.insert).toHaveBeenCalledWith({
        table: 'model_metrics',
        values: [metrics],
        format: 'JSONEachRow'
      });
    });
  });

  describe('getFeedbackStats', () => {
    it('should successfully retrieve feedback statistics', async () => {
      const recommendationId = 'rec123';
      const mockStats = [
        { feedback: 'like', count: '10' },
        { feedback: 'dislike', count: '2' }
      ];

      const mockResultSet = {
        json: jest.fn().mockResolvedValue(mockStats)
      };

      mockedClient.query.mockResolvedValue(mockResultSet as any);

      const result = await clickHouseClient.getFeedbackStats(recommendationId);

      expect(result).toEqual(mockStats);
      expect(mockedClient.query).toHaveBeenCalledWith({
        query: `
          SELECT 
            feedback,
            count(*) as count
          FROM recommendation_feedback
          WHERE recommendation_id = '${recommendationId}'
          GROUP BY feedback
        `,
        format: 'JSONEachRow'
      });
    });
  });

  describe('getRecommendationPerformance', () => {
    it('should successfully retrieve recommendation performance metrics', async () => {
      const userId = 'user123';
      const timeframe = 'day';
      const mockPerformance = [
        { period: '2023-01-01', avg_ctr: '0.15', avg_freshness: '0.25', avg_diversity: '0.8' }
      ];

      const mockResultSet = {
        json: jest.fn().mockResolvedValue(mockPerformance)
      };

      mockedClient.query.mockResolvedValue(mockResultSet as any);

      const result = await clickHouseClient.getRecommendationPerformance(userId, timeframe);

      expect(result).toEqual(mockPerformance);
      expect(mockedClient.query).toHaveBeenCalledWith({
        query: `
          SELECT 
            date_trunc('${timeframe}', timestamp) as period,
            avg(ctr) as avg_ctr,
            avg(freshness_ratio) as avg_freshness,
            avg(diversity_score) as avg_diversity
          FROM recommendation_metrics
          WHERE user_id = '${userId}'
          GROUP BY period
          ORDER BY period
        `,
        format: 'JSONEachRow'
      });
    });
  });

  describe('close', () => {
    it('should successfully close the ClickHouse client connection', async () => {
      mockedClient.close.mockResolvedValue(undefined as any);

      await expect(clickHouseClient.close()).resolves.not.toThrow();

      expect(mockedClient.close).toHaveBeenCalled();
    });
  });
});