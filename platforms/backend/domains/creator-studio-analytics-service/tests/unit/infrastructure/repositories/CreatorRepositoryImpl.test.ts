import { CreatorRepositoryImpl } from "../../../../src/infrastructure/repositories/CreatorRepositoryImpl";
import DatabaseConnection from "../../../../src/infrastructure/database/DatabaseConnection";
import { CreatorTier, KYCStatus } from "../../../../src/domain/models/Creator";
import { QueryResult } from "pg";

// Mock DatabaseConnection
jest.mock("../../../../src/infrastructure/database/DatabaseConnection");

describe("CreatorRepositoryImpl", () => {
  let creatorRepository: CreatorRepositoryImpl;
  let mockDb: jest.Mocked<DatabaseConnection>;
  
  beforeEach(() => {
    // Create a mock database connection
    mockDb = {
      isConnectedToDatabase: jest.fn().mockReturnValue(true),
      query: jest.fn(),
      getPool: jest.fn(),
      close: jest.fn(),
    } as any;
    
    // Mock the getInstance method to return our mock
    (DatabaseConnection.getInstance as jest.Mock).mockReturnValue(mockDb);
    
    creatorRepository = new CreatorRepositoryImpl();
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  describe("findById", () => {
    it("should return a creator when found", async () => {
      const mockRow = {
        id: "1",
        user_id: "user1",
        tier: "standard",
        kyc_status: "verified",
        payout_ref: "",
        coins: 0,
        unlocked_features: [],
        settings: {},
        analytics_settings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      const mockResult = {
        rows: [mockRow],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: []
      } as QueryResult;
      
      mockDb.query.mockResolvedValue(mockResult);
      
      const result = await creatorRepository.findById("1");
      
      expect(result).toEqual({
        id: "1",
        userId: "user1",
        tier: "standard",
        kycStatus: "verified",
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
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
      expect(mockDb.query).toHaveBeenCalledWith(expect.stringContaining("SELECT"), ["1"]);
    });
    
    it("should return null when creator not found", async () => {
      const mockResult = {
        rows: [],
        rowCount: 0,
        command: "",
        oid: 0,
        fields: []
      } as QueryResult;
      
      mockDb.query.mockResolvedValue(mockResult);
      
      const result = await creatorRepository.findById("1");
      
      expect(result).toBeNull();
    });
    
    it("should return null when database is not connected", async () => {
      mockDb.isConnectedToDatabase.mockReturnValue(false);
      
      const result = await creatorRepository.findById("1");
      
      expect(result).toBeNull();
      expect(mockDb.query).not.toHaveBeenCalled();
    });
    
    it("should return null when query throws an error", async () => {
      mockDb.query.mockRejectedValue(new Error("Database error"));
      
      const result = await creatorRepository.findById("1");
      
      expect(result).toBeNull();
    });
  });
  
  describe("findByUserId", () => {
    it("should return a creator when found", async () => {
      const mockRow = {
        id: "1",
        user_id: "user1",
        tier: "standard",
        kyc_status: "verified",
        payout_ref: "",
        coins: 0,
        unlocked_features: [],
        settings: {},
        analytics_settings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      const mockResult = {
        rows: [mockRow],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: []
      } as QueryResult;
      
      mockDb.query.mockResolvedValue(mockResult);
      
      const result = await creatorRepository.findByUserId("user1");
      
      expect(result).toEqual({
        id: "1",
        userId: "user1",
        tier: "standard",
        kycStatus: "verified",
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
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
      expect(mockDb.query).toHaveBeenCalledWith(expect.stringContaining("SELECT"), ["user1"]);
    });
    
    it("should return null when creator not found", async () => {
      const mockResult = {
        rows: [],
        rowCount: 0,
        command: "",
        oid: 0,
        fields: []
      } as QueryResult;
      
      mockDb.query.mockResolvedValue(mockResult);
      
      const result = await creatorRepository.findByUserId("user1");
      
      expect(result).toBeNull();
    });
    
    it("should return null when database is not connected", async () => {
      mockDb.isConnectedToDatabase.mockReturnValue(false);
      
      const result = await creatorRepository.findByUserId("user1");
      
      expect(result).toBeNull();
      expect(mockDb.query).not.toHaveBeenCalled();
    });
    
    it("should return null when query throws an error", async () => {
      mockDb.query.mockRejectedValue(new Error("Database error"));
      
      const result = await creatorRepository.findByUserId("user1");
      
      expect(result).toBeNull();
    });
  });
  
  describe("create", () => {
    it("should create a new creator", async () => {
      const mockRow = {
        id: "1",
        user_id: "user1",
        tier: "standard",
        kyc_status: "not_submitted",
        payout_ref: "",
        coins: 0,
        unlocked_features: [],
        settings: {},
        analytics_settings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      const mockResult = {
        rows: [mockRow],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: []
      } as QueryResult;
      
      mockDb.query.mockResolvedValue(mockResult);
      
      const result = await creatorRepository.create({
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
      
      expect(result).toEqual({
        id: "1",
        userId: "user1",
        tier: "standard",
        kycStatus: "not_submitted",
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
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
      expect(mockDb.query).toHaveBeenCalledWith(expect.stringContaining("INSERT"), expect.any(Array));
    });
    
    it("should throw error when database is not connected", async () => {
      mockDb.isConnectedToDatabase.mockReturnValue(false);
      
      await expect(creatorRepository.create({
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
      })).rejects.toThrow("Database not connected, cannot create creator");
    });
    
    it("should throw error when query throws an error", async () => {
      mockDb.query.mockRejectedValue(new Error("Database error"));
      
      await expect(creatorRepository.create({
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
      })).rejects.toThrow("Database error");
    });
  });
  
  describe("update", () => {
    it("should update a creator", async () => {
      const mockRow = {
        id: "1",
        user_id: "user1",
        tier: "premium",
        kyc_status: "not_submitted",
        payout_ref: "",
        coins: 0,
        unlocked_features: [],
        settings: {},
        analytics_settings: {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      const mockResult = {
        rows: [mockRow],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: []
      } as QueryResult;
      
      mockDb.query.mockResolvedValue(mockResult);
      
      const result = await creatorRepository.update("1", { 
        tier: CreatorTier.PREMIUM,
        coins: 100,
        unlockedFeatures: ["feature1"],
        analyticsSettings: {
          visionDeskEnabled: false,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "30d",
        }
      });
      
      expect(result).toEqual({
        id: "1",
        userId: "user1",
        tier: "premium",
        kycStatus: "not_submitted",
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
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
      expect(mockDb.query).toHaveBeenCalledWith(expect.stringContaining("UPDATE"), expect.any(Array));
    });
    
    it("should throw error when creator not found", async () => {
      const mockResult = {
        rows: [],
        rowCount: 0,
        command: "",
        oid: 0,
        fields: []
      } as QueryResult;
      
      mockDb.query.mockResolvedValue(mockResult);
      
      await expect(creatorRepository.update("1", { tier: CreatorTier.PREMIUM }))
        .rejects
        .toThrow("Creator not found");
    });
    
    it("should throw error when database is not connected", async () => {
      mockDb.isConnectedToDatabase.mockReturnValue(false);
      
      await expect(creatorRepository.update("1", { tier: CreatorTier.PREMIUM }))
        .rejects
        .toThrow("Database not connected, cannot update creator");
    });
    
    it("should throw error when query throws an error", async () => {
      mockDb.query.mockRejectedValue(new Error("Database error"));
      
      await expect(creatorRepository.update("1", { tier: CreatorTier.PREMIUM }))
        .rejects
        .toThrow("Database error");
    });
  });
  
  describe("delete", () => {
    it("should delete a creator and return true", async () => {
      const mockResult = {
        rows: [],
        rowCount: 1,
        command: "",
        oid: 0,
        fields: []
      } as QueryResult;
      
      mockDb.query.mockResolvedValue(mockResult);
      
      const result = await creatorRepository.delete("1");
      
      expect(result).toBe(true);
      expect(mockDb.query).toHaveBeenCalledWith(expect.stringContaining("DELETE"), ["1"]);
    });
    
    it("should return false when creator not found", async () => {
      const mockResult = {
        rows: [],
        rowCount: 0,
        command: "",
        oid: 0,
        fields: []
      } as QueryResult;
      
      mockDb.query.mockResolvedValue(mockResult);
      
      const result = await creatorRepository.delete("1");
      
      expect(result).toBe(false);
    });
    
    it("should throw error when database is not connected", async () => {
      mockDb.isConnectedToDatabase.mockReturnValue(false);
      
      await expect(creatorRepository.delete("1"))
        .rejects
        .toThrow("Database not connected, cannot delete creator");
    });
    
    it("should throw error when query throws an error", async () => {
      mockDb.query.mockRejectedValue(new Error("Database error"));
      
      await expect(creatorRepository.delete("1"))
        .rejects
        .toThrow("Database error");
    });
  });
});