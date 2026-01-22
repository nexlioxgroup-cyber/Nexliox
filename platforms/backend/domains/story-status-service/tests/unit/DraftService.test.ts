import { DraftServiceImpl } from '../../src/application/services/DraftServiceImpl';
import { Draft } from '../../src/domain/models';

// Mock repositories
const mockDraftRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findExpired: jest.fn()
};

describe('DraftService', () => {
  let draftService: DraftServiceImpl;

  beforeEach(() => {
    draftService = new DraftServiceImpl(
      mockDraftRepository as any
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('createDraft', () => {
    it('should create a draft with default values', async () => {
      const draftData: Omit<Draft, 'id' | 'createdAt' | 'updatedAt'> = {
        userId: 'user123',
        spec: { content: 'test draft' },
        version: 1,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      };
      
      const expectedDraft = {
        ...draftData,
        id: 'draft123',
        createdAt: new Date(),
        updatedAt: new Date(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      };
      
      mockDraftRepository.create.mockResolvedValue(expectedDraft);
      
      const result = await draftService.createDraft(draftData);
      
      expect(result).toEqual(expectedDraft);
      expect(mockDraftRepository.create).toHaveBeenCalledWith({
        ...draftData,
        id: '',
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date)
      });
    });

    it('should throw an error if user ID is missing', async () => {
      const draftData = {
        spec: { content: 'test draft' },
        version: 1
      } as any;
      
      await expect(draftService.createDraft(draftData))
        .rejects
        .toThrow('User ID is required');
    });
  });

  describe('getDraftById', () => {
    it('should return a draft by ID', async () => {
      const draft: Draft = {
        id: 'draft123',
        userId: 'user123',
        spec: { content: 'test draft' },
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        expiresAt: new Date()
      };
      
      mockDraftRepository.findById.mockResolvedValue(draft);
      
      const result = await draftService.getDraftById('draft123');
      
      expect(result).toEqual(draft);
      expect(mockDraftRepository.findById).toHaveBeenCalledWith('draft123');
    });

    it('should return null if draft is not found', async () => {
      mockDraftRepository.findById.mockResolvedValue(null);
      
      const result = await draftService.getDraftById('nonexistent');
      
      expect(result).toBeNull();
    });
  });

  describe('updateDraft', () => {
    it('should update a draft', async () => {
      const draft: Draft = {
        id: 'draft123',
        userId: 'user123',
        spec: { content: 'updated draft' },
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        expiresAt: new Date()
      };
      
      mockDraftRepository.update.mockResolvedValue(draft);
      
      const result = await draftService.updateDraft(draft);
      
      expect(result).toEqual(draft);
      expect(mockDraftRepository.update).toHaveBeenCalledWith(draft);
    });

    it('should throw an error if draft ID is missing', async () => {
      const draft = {
        userId: 'user123',
        spec: { content: 'updated draft' },
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        expiresAt: new Date()
      } as any;
      
      await expect(draftService.updateDraft(draft))
        .rejects
        .toThrow('Draft ID is required');
    });
  });

  describe('deleteDraft', () => {
    it('should delete a draft', async () => {
      await draftService.deleteDraft('draft123');
      
      expect(mockDraftRepository.delete).toHaveBeenCalledWith('draft123');
    });
  });
});