import { FeedbackAggregationJob } from '../../src/background-jobs/FeedbackAggregationJob';
import { ClickHouseAnalyticsClient } from '../../src/infrastructure/analytics/ClickHouseClient';
import { KafkaEventBus } from '../../src/infrastructure/eventbus/KafkaClient';

// Mock dependencies
const mockClickHouse = {
  query: jest.fn()
} as any;

const mockKafka = {
  sendAlertEvent: jest.fn()
} as any;

describe('FeedbackAggregationJob', () => {
  let feedbackAggregationJob: FeedbackAggregationJob;

  beforeEach(() => {
    jest.clearAllMocks();
    feedbackAggregationJob = new FeedbackAggregationJob(mockClickHouse, mockKafka);
  });

  describe('run', () => {
    it('should execute all steps successfully', async () => {
      // Mock all methods
      (mockClickHouse.query as jest.Mock)
        .mockResolvedValueOnce([]) // aggregateFeedback
        .mockResolvedValueOnce({}) // getHistoricalMetrics
        .mockResolvedValueOnce([]); // getHistoricalMetrics query

      (mockKafka.sendAlertEvent as jest.Mock).mockResolvedValue(undefined);

      await expect(feedbackAggregationJob.run()).resolves.not.toThrow();

      // Verify methods were called
      expect(mockClickHouse.query).toHaveBeenCalled();
      expect(mockKafka.sendAlertEvent).not.toHaveBeenCalled(); // No drift detected
    });

    it('should handle errors gracefully', async () => {
      // Mock a query error
      (mockClickHouse.query as jest.Mock).mockRejectedValue(new Error('Query error'));

      await expect(feedbackAggregationJob.run()).rejects.toThrow('Query error');
    });
  });

  describe('aggregateFeedback', () => {
    it('should aggregate feedback correctly', async () => {
      const mockFeedbackData = [
        { feedback: 'like', feedback_count: 5, candidate_id: 'candidate1' },
        { feedback: 'click', feedback_count: 3, candidate_id: 'candidate1' },
        { feedback: 'dislike', feedback_count: 2, candidate_id: 'candidate2' }
      ];

      (mockClickHouse.query as jest.Mock).mockResolvedValue(mockFeedbackData);

      const result = await (feedbackAggregationJob as any).aggregateFeedback();

      expect(result).toHaveProperty('totalFeedback', 10);
      expect(result).toHaveProperty('feedbackByType');
      expect(result).toHaveProperty('feedbackByCandidate');
      expect(result.feedbackByType.like).toBe(5);
      expect(result.feedbackByCandidate.candidate1).toBe(8);
    });

    it('should handle empty feedback data', async () => {
      (mockClickHouse.query as jest.Mock).mockResolvedValue([]);

      const result = await (feedbackAggregationJob as any).aggregateFeedback();

      expect(result).toHaveProperty('totalFeedback', 0);
      expect(result).toHaveProperty('feedbackByType');
      expect(result).toHaveProperty('feedbackByCandidate');
    });
  });

  describe('computePerformanceMetrics', () => {
    it('should compute performance metrics correctly', () => {
      const feedbackMetrics = {
        totalFeedback: 10,
        feedbackByType: {
          like: 4,
          click: 3,
          dislike: 2,
          skip: 1
        },
        feedbackByCandidate: {
          candidate1: 5,
          candidate2: 3,
          candidate3: 2
        }
      };

      const result = (feedbackAggregationJob as any).computePerformanceMetrics(feedbackMetrics);

      expect(result).toHaveProperty('ctr');
      expect(result).toHaveProperty('engagementRate');
      expect(result).toHaveProperty('diversityScore');
    });

    it('should handle zero feedback', () => {
      const feedbackMetrics = {
        totalFeedback: 0,
        feedbackByType: {},
        feedbackByCandidate: {}
      };

      const result = (feedbackAggregationJob as any).computePerformanceMetrics(feedbackMetrics);

      expect(result.ctr).toBe(0);
      expect(result.engagementRate).toBe(0);
      expect(result.diversityScore).toBe(0);
    });
  });

  describe('detectModelDrift', () => {
    it('should detect drift when metrics exceed threshold', async () => {
      const performanceMetrics = {
        ctr: 0.2,
        engagementRate: 0.3,
        diversityScore: 0.4
      };

      const historicalMetrics = {
        ctr_avg: 0.5,
        engagement_rate_avg: 0.6,
        diversity_score_avg: 0.7
      };

      // Mock getHistoricalMetrics to return historical data
      (feedbackAggregationJob as any).getHistoricalMetrics = jest.fn().mockResolvedValue(historicalMetrics);

      const result = await (feedbackAggregationJob as any).detectModelDrift(performanceMetrics);

      expect(result).toBe(true);
    });

    it('should not detect drift when metrics are within threshold', async () => {
      const performanceMetrics = {
        ctr: 0.45,
        engagementRate: 0.55,
        diversityScore: 0.65
      };

      const historicalMetrics = {
        ctr_avg: 0.5,
        engagement_rate_avg: 0.6,
        diversity_score_avg: 0.7
      };

      // Mock getHistoricalMetrics to return historical data
      (feedbackAggregationJob as any).getHistoricalMetrics = jest.fn().mockResolvedValue(historicalMetrics);

      const result = await (feedbackAggregationJob as any).detectModelDrift(performanceMetrics);

      expect(result).toBe(false);
    });
  });

  describe('generateDriftAlert', () => {
    it('should generate drift alert successfully', async () => {
      (mockKafka.sendAlertEvent as jest.Mock).mockResolvedValue(undefined);

      await (feedbackAggregationJob as any).generateDriftAlert();

      expect(mockKafka.sendAlertEvent).toHaveBeenCalledWith({
        eventType: 'model_drift_detected',
        message: 'Model drift detected in recommendation engine',
        severity: 'warning',
        timestamp: expect.any(String)
      });
    });

    it('should handle errors when generating drift alert', async () => {
      (mockKafka.sendAlertEvent as jest.Mock).mockRejectedValue(new Error('Kafka error'));

      // This should not throw an error as it's wrapped in try-catch
      await expect((feedbackAggregationJob as any).generateDriftAlert()).resolves.not.toThrow();
    });
  });
});