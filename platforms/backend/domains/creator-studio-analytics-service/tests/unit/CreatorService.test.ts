import { CreatorServiceImpl } from "../../src/application/services/CreatorServiceImpl";
import { CreatorRepositoryImpl } from "../../src/infrastructure/repositories/CreatorRepositoryImpl";
import { CreatorTier, KYCStatus } from "../../src/domain/models/Creator";

describe("CreatorService", () => {
  let creatorService: CreatorServiceImpl;
  let mockCreatorRepository: jest.Mocked<CreatorRepositoryImpl>;

  beforeEach(() => {
    mockCreatorRepository = {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      updateTier: jest.fn(),
      updateKYCStatus: jest.fn(),
      delete: jest.fn(),
    } as any;

    creatorService = new CreatorServiceImpl(mockCreatorRepository);
  });

  describe("getCreator", () => {
    it("should return a creator when found", async () => {
      const mockCreator = {
        id: "1",
        userId: "user1",
        tier: CreatorTier.STANDARD,
        kycStatus: KYCStatus.VERIFIED,
        payoutRef: "",
        coins: 0,
        unlockedFeatures: [],
        settings: {},
        analyticsSettings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCreatorRepository.findById.mockResolvedValue(mockCreator);

      const result = await creatorService.getCreator("1");

      expect(result).toEqual(mockCreator);
      expect(mockCreatorRepository.findById).toHaveBeenCalledWith("1");
    });

    it("should return null when creator not found", async () => {
      mockCreatorRepository.findById.mockResolvedValue(null);

      const result = await creatorService.getCreator("1");

      expect(result).toBeNull();
    });
  });

  describe("createCreator", () => {
    it("should create a new creator", async () => {
      const mockCreator = {
        id: "1",
        userId: "user1",
        tier: CreatorTier.STANDARD,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        payoutRef: "",
        coins: 0,
        unlockedFeatures: [],
        settings: {},
        analyticsSettings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCreatorRepository.create.mockResolvedValue(mockCreator);

      const result = await creatorService.createCreator(
        "user1",
        CreatorTier.STANDARD,
        KYCStatus.NOT_SUBMITTED,
      );

      expect(result).toEqual(mockCreator);
      expect(mockCreatorRepository.create).toHaveBeenCalledWith({
        userId: "user1",
        tier: CreatorTier.STANDARD,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        payoutRef: "",
        coins: 0,
        unlockedFeatures: [],
        settings: {},
        analyticsSettings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
      });
    });
  });

  describe("updateCreatorTier", () => {
    it("should update creator tier", async () => {
      const mockCreator = {
        id: "1",
        userId: "user1",
        tier: CreatorTier.PREMIUM,
        kycStatus: KYCStatus.NOT_SUBMITTED,
        payoutRef: "",
        coins: 0,
        unlockedFeatures: [],
        settings: {},
        analyticsSettings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCreatorRepository.updateTier.mockResolvedValue(mockCreator);

      const result = await creatorService.updateCreatorTier(
        "1",
        CreatorTier.PREMIUM,
      );

      expect(result).toEqual(mockCreator);
      expect(mockCreatorRepository.updateTier).toHaveBeenCalledWith(
        "1",
        CreatorTier.PREMIUM,
      );
    });
  });

  describe("updateCreatorKYCStatus", () => {
    it("should update creator KYC status", async () => {
      const mockCreator = {
        id: "1",
        userId: "user1",
        tier: CreatorTier.STANDARD,
        kycStatus: KYCStatus.VERIFIED,
        payoutRef: "",
        coins: 0,
        unlockedFeatures: [],
        settings: {},
        analyticsSettings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockCreatorRepository.updateKYCStatus.mockResolvedValue(mockCreator);

      const result = await creatorService.updateCreatorKYCStatus(
        "1",
        KYCStatus.VERIFIED,
      );

      expect(result).toEqual(mockCreator);
      expect(mockCreatorRepository.updateKYCStatus).toHaveBeenCalledWith(
        "1",
        KYCStatus.VERIFIED,
      );
    });
  });

  describe("deleteCreator", () => {
    it("should delete a creator", async () => {
      mockCreatorRepository.delete.mockResolvedValue(true);

      const result = await creatorService.deleteCreator("1");

      expect(result).toBe(true);
      expect(mockCreatorRepository.delete).toHaveBeenCalledWith("1");
    });
  });
});