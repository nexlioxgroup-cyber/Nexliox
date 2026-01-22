import { DsrComplianceService } from './DsrComplianceService';

// Mock repositories
const mockExportRequestRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  deleteById: jest.fn(),
  findExpired: jest.fn()
};

const mockDeletionRequestRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  deleteById: jest.fn()
};

const mockAnonymizationRequestRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  deleteById: jest.fn()
};

const mockImpressionRepository = {
  findByUserId: jest.fn(),
  delete: jest.fn()
};

const mockClickRepository = {
  findByUserId: jest.fn(),
  delete: jest.fn()
};

const mockCampaignRepository = {
  findByAdvertiserId: jest.fn()
};

describe('DsrComplianceService', () => {
  let dsrComplianceService: DsrComplianceService;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create a new instance of DsrComplianceService with mocked dependencies
    dsrComplianceService = new DsrComplianceService(
      mockExportRequestRepository as any,
      mockDeletionRequestRepository as any,
      mockAnonymizationRequestRepository as any,
      mockImpressionRepository as any,
      mockClickRepository as any,
      mockCampaignRepository as any
    );
  });

  describe('exportUserData', () => {
    it('should create an export request and return a file path', async () => {
      const userId = 'user-1';
      
      mockImpressionRepository.findByUserId.mockResolvedValueOnce([
        { id: 'imp-1', auctionId: 'auction-1', campaignId: 'campaign-1', creativeId: 'creative-1', adPlacementId: 'placement-1', viewabilityScore: 0.75, timeInView: 5, timestamp: new Date() }
      ]);
      
      mockClickRepository.findByUserId.mockResolvedValueOnce([
        { id: 'click-1', impressionId: 'imp-1', auctionId: 'auction-1', campaignId: 'campaign-1', creativeId: 'creative-1', adPlacementId: 'placement-1', timestamp: new Date() }
      ]);
      
      mockCampaignRepository.findByAdvertiserId.mockResolvedValueOnce([
        { id: 'campaign-1', name: 'Test Campaign', type: 'display', status: 'active', budget: 1000, billingType: 'cpm', bidAmount: 2.5, startDate: new Date(), endDate: new Date() }
      ]);
      
      mockExportRequestRepository.save.mockResolvedValue(undefined);
      
      const filePath = await dsrComplianceService.exportUserData(userId);
      
      expect(filePath).toContain('.json');
      expect(mockExportRequestRepository.save).toHaveBeenCalledTimes(3); // Creation, processing, completed
    });
  });

  describe('deleteUserData', () => {
    it('should delete user data and create a deletion request', async () => {
      const userId = 'user-1';
      
      mockImpressionRepository.findByUserId.mockResolvedValueOnce([
        { id: 'imp-1', auctionId: 'auction-1', campaignId: 'campaign-1', creativeId: 'creative-1', adPlacementId: 'placement-1', viewabilityScore: 0.75, timeInView: 5, timestamp: new Date() }
      ]);
      
      mockClickRepository.findByUserId.mockResolvedValueOnce([
        { id: 'click-1', impressionId: 'imp-1', auctionId: 'auction-1', campaignId: 'campaign-1', creativeId: 'creative-1', adPlacementId: 'placement-1', timestamp: new Date() }
      ]);
      
      mockDeletionRequestRepository.save.mockResolvedValueOnce(undefined);
      mockImpressionRepository.delete.mockResolvedValueOnce(undefined);
      mockClickRepository.delete.mockResolvedValueOnce(undefined);
      
      await dsrComplianceService.deleteUserData(userId);
      
      expect(mockDeletionRequestRepository.save).toHaveBeenCalledTimes(3); // Creation, processing, completed
      expect(mockImpressionRepository.delete).toHaveBeenCalledWith('imp-1');
      expect(mockClickRepository.delete).toHaveBeenCalledWith('click-1');
    });
  });

  describe('checkUserDataExists', () => {
    it('should return true when user has data', async () => {
      const userId = 'user-1';
      
      mockImpressionRepository.findByUserId.mockResolvedValueOnce([
        { id: 'imp-1', auctionId: 'auction-1', campaignId: 'campaign-1', creativeId: 'creative-1', adPlacementId: 'placement-1', viewabilityScore: 0.75, timeInView: 5, timestamp: new Date() }
      ]);
      
      mockClickRepository.findByUserId.mockResolvedValueOnce([]);
      
      const exists = await dsrComplianceService.checkUserDataExists(userId);
      
      expect(exists).toBe(true);
    });

    it('should return false when user has no data', async () => {
      const userId = 'user-1';
      
      mockImpressionRepository.findByUserId.mockResolvedValueOnce([]);
      mockClickRepository.findByUserId.mockResolvedValueOnce([]);
      
      const exists = await dsrComplianceService.checkUserDataExists(userId);
      
      expect(exists).toBe(false);
    });
  });
});