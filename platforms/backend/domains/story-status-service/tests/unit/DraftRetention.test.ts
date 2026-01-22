import { DraftServiceImpl } from '../../src/application/services/DraftServiceImpl';
import { DraftRepository } from '../../src/domain/repositories';
import { Draft } from '../../src/domain/models';

// Mock the repository
const mockDraftRepository: jest.Mocked<DraftRepository> = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findExpired: jest.fn(),
  deleteExpired: jest.fn()
};

describe('Draft Retention', () => {
  let draftService: DraftServiceImpl;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create service instance
    draftService = new DraftServiceImpl(mockDraftRepository);
  });

  describe('extendDraftRetention', () => {
    it('should extend draft retention successfully', async () => {
      const userId = 'user123';
      const draftId = 'draft456';
      const now = new Date();
      
      const mockDraft: Draft = {
        id: draftId,
        userId: userId,
        spec: { content: 'test' },
        version: 1,
        createdAt: now,
        updatedAt: now,
        expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
      };
      
      mockDraftRepository.findById.mockResolvedValue(mockDraft);
      mockDraftRepository.update.mockResolvedValue({
        ...mockDraft,
        expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
      });
      
      const result = await draftService.extendDraftRetention(userId, draftId);
      
      expect(mockDraftRepository.findById).toHaveBeenCalledWith(draftId);
      expect(mockDraftRepository.update).toHaveBeenCalled();
      expect(result).toBeDefined();
      expect(result?.expiresAt.getTime()).toBeGreaterThan(mockDraft.expiresAt.getTime());
    });

    it('should return null if draft is not found', async () => {
      const userId = 'user123';
      const draftId = 'draft456';
      
      mockDraftRepository.findById.mockResolvedValue(null);
      
      const result = await draftService.extendDraftRetention(userId, draftId);
      
      expect(mockDraftRepository.findById).toHaveBeenCalledWith(draftId);
      expect(result).toBeNull();
    });

    it('should return null if draft belongs to different user', async () => {
      const userId = 'user123';
      const draftId = 'draft456';
      const now = new Date();
      
      const mockDraft: Draft = {
        id: draftId,
        userId: 'different-user',
        spec: { content: 'test' },
        version: 1,
        createdAt: now,
        updatedAt: now,
        expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
      };
      
      mockDraftRepository.findById.mockResolvedValue(mockDraft);
      
      const result = await draftService.extendDraftRetention(userId, draftId);
      
      expect(mockDraftRepository.findById).toHaveBeenCalledWith(draftId);
      expect(result).toBeNull();
    });

    it('should throw an error if user ID is missing', async () => {
      const draftId = 'draft456';
      
      await expect(draftService.extendDraftRetention('', draftId)).rejects.toThrow('User ID is required');
    });

    it('should throw an error if draft ID is missing', async () => {
      const userId = 'user123';
      
      await expect(draftService.extendDraftRetention(userId, '')).rejects.toThrow('Draft ID is required');
    });
  });

  describe('cleanupExpiredDrafts', () => {
    it('should cleanup expired drafts', async () => {
      const now = new Date();
      const expiredDrafts: Draft[] = [
        {
          id: 'draft1',
          userId: 'user1',
          spec: { content: 'test1' },
          version: 1,
          createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
          expiresAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000) // Expired 5 days ago
        },
        {
          id: 'draft2',
          userId: 'user2',
          spec: { content: 'test2' },
          version: 1,
          createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
          expiresAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) // Expired 2 days ago
        }
      ];
      
      mockDraftRepository.findExpired.mockResolvedValue(expiredDrafts);
      mockDraftRepository.delete.mockResolvedValue();
      
      const result = await draftService.cleanupExpiredDrafts();
      
      expect(mockDraftRepository.findExpired).toHaveBeenCalled();
      expect(mockDraftRepository.delete).toHaveBeenCalledTimes(2);
      expect(result).toBe(2);
    });

    it('should return 0 if no expired drafts found', async () => {
      mockDraftRepository.findExpired.mockResolvedValue([]);
      
      const result = await draftService.cleanupExpiredDrafts();
      
      expect(mockDraftRepository.findExpired).toHaveBeenCalled();
      expect(mockDraftRepository.delete).not.toHaveBeenCalled();
      expect(result).toBe(0);
    });
  });
});