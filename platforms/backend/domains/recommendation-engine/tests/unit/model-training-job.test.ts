import { ModelTrainingJob } from '../../src/background-jobs/ModelTrainingJob';
import { ClickHouseAnalyticsClient } from '../../src/infrastructure/analytics/ClickHouseClient';
import { AiGatewayClient } from '../../src/infrastructure/ai/AiGatewayClient';

// Mock dependencies
const mockClickHouse = {
  query: jest.fn()
} as any;

const mockAiClient = {} as any;

describe('ModelTrainingJob', () => {
  let modelTrainingJob: ModelTrainingJob;

  beforeEach(() => {
    jest.clearAllMocks();
    modelTrainingJob = new ModelTrainingJob(mockClickHouse, mockAiClient);
  });

  describe('run', () => {
    it('should execute all steps successfully', async () => {
      // Mock all methods
      (mockClickHouse.query as jest.Mock).mockResolvedValue([]);
      (modelTrainingJob as any).preprocessData = jest.fn().mockResolvedValue([]);
      (modelTrainingJob as any).trainModels = jest.fn().mockResolvedValue([]);
      (modelTrainingJob as any).evaluateModels = jest.fn().mockResolvedValue({});
      (modelTrainingJob as any).registerNewModels = jest.fn().mockResolvedValue(undefined);

      await expect(modelTrainingJob.run()).resolves.not.toThrow();

      // Verify methods were called
      expect(mockClickHouse.query).toHaveBeenCalled();
      expect((modelTrainingJob as any).preprocessData).toHaveBeenCalled();
      expect((modelTrainingJob as any).trainModels).toHaveBeenCalled();
      expect((modelTrainingJob as any).evaluateModels).toHaveBeenCalled();
      expect((modelTrainingJob as any).registerNewModels).toHaveBeenCalled();
    });

    it('should handle errors gracefully', async () => {
      // Mock a query error
      (mockClickHouse.query as jest.Mock).mockRejectedValue(new Error('Query error'));

      await expect(modelTrainingJob.run()).rejects.toThrow('Query error');
    });
  });

  describe('fetchTrainingData', () => {
    it('should fetch training data successfully', async () => {
      const mockTrainingData = [
        { user_id: 'user1', content_item_id: 'item1', interaction_type: 'view', timestamp: '2023-01-01T00:00:00Z' }
      ];

      (mockClickHouse.query as jest.Mock).mockResolvedValue(mockTrainingData);

      const result = await (modelTrainingJob as any).fetchTrainingData();

      expect(result).toEqual(mockTrainingData);
    });

    it('should handle query errors gracefully', async () => {
      (mockClickHouse.query as jest.Mock).mockRejectedValue(new Error('Query error'));

      const result = await (modelTrainingJob as any).fetchTrainingData();

      expect(result).toEqual([]);
    });
  });

  describe('preprocessData', () => {
    it('should preprocess data correctly', async () => {
      const trainingData = [
        { user_id: 'user1', content_item_id: 'item1', interaction_type: 'view', timestamp: '2023-01-01T00:00:00Z' },
        { user_id: 'user1', content_item_id: 'item2', interaction_type: 'like', timestamp: '2023-01-01T00:00:00Z' }
      ];

      const result = await (modelTrainingJob as any).preprocessData(trainingData);

      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('userId', 'user1');
      expect(result[0]).toHaveProperty('features');
      expect(result[0]).toHaveProperty('labels');
    });

    it('should handle empty training data', async () => {
      const trainingData: any[] = [];

      const result = await (modelTrainingJob as any).preprocessData(trainingData);

      expect(result).toEqual([]);
    });
  });

  describe('extractUserFeatures', () => {
    it('should extract user features correctly', () => {
      const interactions = [
        { interaction_type: 'view' },
        { interaction_type: 'like' },
        { interaction_type: 'share' },
        { interaction_type: 'comment' },
        { interaction_type: 'view' }
      ];

      const result = (modelTrainingJob as any).extractUserFeatures(interactions);

      expect(result).toHaveProperty('interactionCount', 5);
      expect(result).toHaveProperty('viewCount', 2);
      expect(result).toHaveProperty('likeCount', 1);
      expect(result).toHaveProperty('shareCount', 1);
      expect(result).toHaveProperty('commentCount', 1);
      expect(result).toHaveProperty('recencyScore');
      expect(result).toHaveProperty('engagementRate');
    });
  });

  describe('extractLabels', () => {
    it('should extract labels correctly for positive interactions', () => {
      const interactions = [
        { interaction_type: 'view' },
        { interaction_type: 'like' } // This makes it positive
      ];

      const result = (modelTrainingJob as any).extractLabels(interactions);

      expect(result).toHaveProperty('clicked', 1);
    });

    it('should extract labels correctly for negative interactions', () => {
      const interactions = [
        { interaction_type: 'view' },
        { interaction_type: 'skip' }
      ];

      const result = (modelTrainingJob as any).extractLabels(interactions);

      expect(result).toHaveProperty('clicked', 0);
    });
  });

  describe('calculateRecencyScore', () => {
    it('should calculate recency score correctly', () => {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
      const interactions = [
        { timestamp: oneHourAgo.toISOString() }
      ];

      const score = (modelTrainingJob as any).calculateRecencyScore(interactions);

      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(1);
    });

    it('should return 0 for empty interactions', () => {
      const interactions: any[] = [];

      const score = (modelTrainingJob as any).calculateRecencyScore(interactions);

      expect(score).toBe(0);
    });
  });

  describe('trainModels', () => {
    it('should train models successfully', async () => {
      // This method uses setTimeout, so we'll advance timers
      jest.useFakeTimers();

      const promise = (modelTrainingJob as any).trainModels([]);
      
      // Advance timers by 3 seconds
      jest.advanceTimersByTime(3000);
      
      const result = await promise;
      
      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('version');
      expect(result[0]).toHaveProperty('algorithm');

      jest.useRealTimers();
    });
  });

  describe('evaluateModels', () => {
    it('should evaluate models successfully', async () => {
      // This method uses setTimeout, so we'll advance timers
      jest.useFakeTimers();

      const trainedModels = [
        { id: 'model-v1' },
        { id: 'model-v2' }
      ];

      const promise = (modelTrainingJob as any).evaluateModels(trainedModels);
      
      // Advance timers by 1.5 seconds
      jest.advanceTimersByTime(1500);
      
      const result = await promise;
      
      expect(result).toHaveProperty('models');
      expect(result).toHaveProperty('bestModel');
      expect(result).toHaveProperty('timestamp');
      expect(result.models).toHaveLength(2);

      jest.useRealTimers();
    });
  });

  describe('registerNewModels', () => {
    it('should register new models successfully', async () => {
      // This method uses setTimeout, so we'll advance timers
      jest.useFakeTimers();

      const trainedModels = [
        { id: 'model-v1' },
        { id: 'model-v2' }
      ];

      const evaluationResults = {
        models: [
          { modelId: 'model-v1', accuracy: 0.85 },
          { modelId: 'model-v2', accuracy: 0.92 }
        ],
        bestModel: 'model-v2',
        timestamp: new Date().toISOString()
      };

      const promise = (modelTrainingJob as any).registerNewModels(trainedModels, evaluationResults);
      
      // Advance timers by 1 second
      jest.advanceTimersByTime(1000);
      
      await expect(promise).resolves.not.toThrow();

      jest.useRealTimers();
    });
  });
});