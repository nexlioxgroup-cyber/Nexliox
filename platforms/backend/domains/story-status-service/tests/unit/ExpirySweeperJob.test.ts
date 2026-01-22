import { ExpirySweeperJob } from '../../src/background-jobs/ExpirySweeperJob';
import { StoryService } from '../../src/application/services/StoryService';
import { DraftService } from '../../src/application/services/DraftService';

// Mock services
const mockStoryService = {
  cleanupExpiredStories: jest.fn()
};

const mockDraftService = {
  cleanupExpiredDrafts: jest.fn()
};

describe('ExpirySweeperJob', () => {
  let expirySweeperJob: ExpirySweeperJob;

  beforeEach(() => {
    expirySweeperJob = new ExpirySweeperJob(
      mockStoryService as unknown as StoryService,
      mockDraftService as unknown as DraftService
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('cleanupExpiredItems', () => {
    it('should clean up expired stories and drafts', async () => {
      mockStoryService.cleanupExpiredStories.mockResolvedValue(5);
      mockDraftService.cleanupExpiredDrafts.mockResolvedValue(3);
      
      // Call the private method through reflection
      const cleanupMethod = (expirySweeperJob as any).cleanupExpiredItems;
      await cleanupMethod.call(expirySweeperJob);
      
      expect(mockStoryService.cleanupExpiredStories).toHaveBeenCalled();
      expect(mockDraftService.cleanupExpiredDrafts).toHaveBeenCalled();
    });
    
    it('should handle errors gracefully', async () => {
      mockStoryService.cleanupExpiredStories.mockRejectedValue(new Error('Database error'));
      
      // Call the private method through reflection
      const cleanupMethod = (expirySweeperJob as any).cleanupExpiredItems;
      
      await expect(cleanupMethod.call(expirySweeperJob)).rejects.toThrow('Database error');
    });
  });
});