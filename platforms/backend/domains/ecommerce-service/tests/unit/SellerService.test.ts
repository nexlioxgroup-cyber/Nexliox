import { SellerService } from '../../src/application/services/SellerService';
import { SellerProfile, KycLevel, SellerStatus } from '../../src/domain/models/SellerProfile';

// Mock repository
const mockSellerProfileRepository = {
  save: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  updateKycLevel: jest.fn(),
  updateStatus: jest.fn(),
  updateRating: jest.fn()
};

describe('SellerService', () => {
  let sellerService: SellerService;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create a new instance of SellerService with mock repository
    sellerService = new SellerService(
      mockSellerProfileRepository as any
    );
  });

  describe('createSellerProfile', () => {
    it('should create a new seller profile successfully', async () => {
      // Arrange
      const sellerData = {
        userId: 'user1',
        kycLevel: KycLevel.Level1,
        rating: 0,
        status: SellerStatus.Active
      };

      mockSellerProfileRepository.save.mockResolvedValue(undefined);

      // Act
      const result = await sellerService.createSellerProfile(sellerData);

      // Assert
      expect(result).toBeInstanceOf(SellerProfile);
      expect(result.userId).toBe(sellerData.userId);
      expect(result.kycLevel).toBe(sellerData.kycLevel);
      expect(result.rating).toBe(sellerData.rating);
      expect(result.status).toBe(sellerData.status);
      expect(mockSellerProfileRepository.save).toHaveBeenCalledWith(result);
    });

    it('should create a seller profile with default values', async () => {
      // Arrange
      const sellerData = {
        userId: 'user1'
      };

      mockSellerProfileRepository.save.mockResolvedValue(undefined);

      // Act
      const result = await sellerService.createSellerProfile(sellerData);

      // Assert
      expect(result).toBeInstanceOf(SellerProfile);
      expect(result.userId).toBe(sellerData.userId);
      expect(result.kycLevel).toBe(KycLevel.Level1);
      expect(result.rating).toBe(0);
      expect(result.status).toBe(SellerStatus.Active);
      expect(mockSellerProfileRepository.save).toHaveBeenCalledWith(result);
    });
  });

  describe('updateSellerProfile', () => {
    it('should update a seller profile successfully', async () => {
      // Arrange
      const sellerId = 'seller1';
      const updateData = {
        kycLevel: KycLevel.Level2,
        rating: 4.5
      };

      const existingSellerProfile = new SellerProfile(
        sellerId,
        'user1',
        KycLevel.Level1,
        0,
        SellerStatus.Active,
        new Date(),
        new Date()
      );

      mockSellerProfileRepository.findById.mockResolvedValue(existingSellerProfile);
      mockSellerProfileRepository.save.mockResolvedValue(undefined);

      // Act
      const result = await sellerService.updateSellerProfile(sellerId, updateData);

      // Assert
      expect(result.kycLevel).toBe(updateData.kycLevel);
      expect(result.rating).toBe(updateData.rating);
      expect(mockSellerProfileRepository.findById).toHaveBeenCalledWith(sellerId);
      expect(mockSellerProfileRepository.save).toHaveBeenCalledWith(result);
    });

    it('should throw an error if seller profile is not found', async () => {
      // Arrange
      const sellerId = 'nonexistent';
      const updateData = { rating: 4.5 };

      mockSellerProfileRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(sellerService.updateSellerProfile(sellerId, updateData))
        .rejects
        .toThrow('Seller profile not found');
    });
  });

  describe('updateSellerKycLevel', () => {
    it('should update seller KYC level successfully', async () => {
      // Arrange
      const sellerId = 'seller1';
      const newKycLevel = KycLevel.Level3;

      const existingSellerProfile = new SellerProfile(
        sellerId,
        'user1',
        KycLevel.Level1,
        0,
        SellerStatus.Active,
        new Date(),
        new Date()
      );

      mockSellerProfileRepository.findById.mockResolvedValue(existingSellerProfile);
      mockSellerProfileRepository.save.mockResolvedValue(undefined);

      // Act
      const result = await sellerService.updateSellerKycLevel(sellerId, newKycLevel);

      // Assert
      expect(result.kycLevel).toBe(newKycLevel);
      expect(mockSellerProfileRepository.findById).toHaveBeenCalledWith(sellerId);
      expect(mockSellerProfileRepository.save).toHaveBeenCalledWith(result);
    });

    it('should throw an error if seller profile is not found', async () => {
      // Arrange
      const sellerId = 'nonexistent';
      const newKycLevel = KycLevel.Level3;

      mockSellerProfileRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(sellerService.updateSellerKycLevel(sellerId, newKycLevel))
        .rejects
        .toThrow('Seller profile not found');
    });
  });
});