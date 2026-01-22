import { ExpirySweeperJob } from '../../src/background-jobs/ExpirySweeperJob';
import { HighlightsSnapshotterJob } from '../../src/background-jobs/HighlightsSnapshotterJob';
import { InteractionAggregatorJob } from '../../src/background-jobs/InteractionAggregatorJob';

// Mock services
const mockStoryService = {
  cleanupExpiredStories: jest.fn(),
};

const mockDraftService = {
  cleanupExpiredDrafts: jest.fn(),
};

const mockHighlightRepository = {
  findByUserId: jest.fn(),
};

const mockStoryInteractionRepository = {
  aggregateInteractions: jest.fn(),
};

describe('Background Jobs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('ExpirySweeperJob', () => {
    it('should start and stop correctly', () => {
      const job = new ExpirySweeperJob(mockStoryService as any, mockDraftService as any);
      
      // Start the job
      job.start(1000);
      
      // Try to start again - should log a warning
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      job.start(1000);
      expect(consoleWarnSpy).toHaveBeenCalledWith('Expiry Sweeper Job is already running');
      
      // Stop the job
      job.stop();
      
      consoleWarnSpy.mockRestore();
    });

    it('should cleanup expired items', async () => {
      const job = new ExpirySweeperJob(mockStoryService as any, mockDraftService as any);
      
      mockStoryService.cleanupExpiredStories.mockResolvedValue(5);
      mockDraftService.cleanupExpiredDrafts.mockResolvedValue(3);
      
      // Call the private method directly for testing
      const cleanupMethod = (job as any).cleanupExpiredItems;
      await cleanupMethod.call(job);
      
      expect(mockStoryService.cleanupExpiredStories).toHaveBeenCalled();
      expect(mockDraftService.cleanupExpiredDrafts).toHaveBeenCalled();
    });
  });

  describe('HighlightsSnapshotterJob', () => {
    it('should start and stop correctly', () => {
      const job = new HighlightsSnapshotterJob(mockStoryService as any, mockHighlightRepository as any);
      
      // Start the job
      job.start(1000);
      
      // Try to start again - should log a warning
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      job.start(1000);
      expect(consoleWarnSpy).toHaveBeenCalledWith('Highlights Snapshotter Job is already running');
      
      // Stop the job
      job.stop();
      
      consoleWarnSpy.mockRestore();
    });
  });

  describe('InteractionAggregatorJob', () => {
    it('should start and stop correctly', () => {
      const job = new InteractionAggregatorJob(mockStoryInteractionRepository as any);
      
      // Start the job
      job.start(1000);
      
      // Try to start again - should log a warning
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      job.start(1000);
      expect(consoleWarnSpy).toHaveBeenCalledWith('Interaction Aggregator Job is already running');
      
      // Stop the job
      job.stop();
      
      consoleWarnSpy.mockRestore();
    });

    it('should aggregate interactions', async () => {
      const job = new InteractionAggregatorJob(mockStoryInteractionRepository as any);
      
      mockStoryInteractionRepository.aggregateInteractions.mockResolvedValue([
        { storyId: 'story1', interactionCount: 10 },
        { storyId: 'story2', interactionCount: 5 }
      ]);
      
      // Call the private method directly for testing
      const aggregateMethod = (job as any).aggregateInteractions;
      await aggregateMethod.call(job);
      
      expect(mockStoryInteractionRepository.aggregateInteractions).toHaveBeenCalled();
    });
  });
});