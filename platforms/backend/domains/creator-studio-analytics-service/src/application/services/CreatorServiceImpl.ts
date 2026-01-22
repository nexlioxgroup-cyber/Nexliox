import { Creator, CreatorTier, KYCStatus } from "../../domain/models";
import { CreatorRepository } from "../../domain/repositories";
import { CreatorService } from "./CreatorService";

export class CreatorServiceImpl implements CreatorService {
  constructor(private creatorRepository: CreatorRepository) {}

  async getCreator(id: string): Promise<Creator | null> {
    try {
      return await this.creatorRepository.findById(id);
    } catch (error) {
      console.error("Error getting creator by ID:", error);
      // Return null instead of throwing to allow graceful degradation
      return null;
    }
  }

  async getCreatorByUserId(userId: string): Promise<Creator | null> {
    try {
      return await this.creatorRepository.findByUserId(userId);
    } catch (error) {
      console.error("Error getting creator by user ID:", error);
      // Return null instead of throwing to allow graceful degradation
      return null;
    }
  }

  async createCreator(
    userId: string,
    tier: CreatorTier,
    kycStatus: KYCStatus,
  ): Promise<Creator> {
    try {
      return await this.creatorRepository.create({
        userId,
        tier,
        kycStatus,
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
    } catch (error) {
      console.error("Error creating creator:", error);
      // Throw a more descriptive error
      throw new Error(`Failed to create creator: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async updateCreatorTier(id: string, tier: CreatorTier): Promise<Creator> {
    try {
      return await this.creatorRepository.updateTier(id, tier);
    } catch (error) {
      console.error("Error updating creator tier:", error);
      throw new Error(`Failed to update creator tier: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async updateCreatorKYCStatus(
    id: string,
    status: KYCStatus,
  ): Promise<Creator> {
    try {
      return await this.creatorRepository.updateKYCStatus(id, status);
    } catch (error) {
      console.error("Error updating creator KYC status:", error);
      throw new Error(`Failed to update creator KYC status: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async deleteCreator(id: string): Promise<boolean> {
    try {
      return await this.creatorRepository.delete(id);
    } catch (error) {
      console.error("Error deleting creator:", error);
      // Return false instead of throwing to allow graceful degradation
      return false;
    }
  }

  // Coin Earnings functionality (FR-E1)
  async addCreatorCoins(id: string, amount: number): Promise<Creator> {
    try {
      const creator = await this.getCreator(id);
      if (!creator) {
        throw new Error("Creator not found");
      }
      
      const updatedCreator = {
        ...creator,
        coins: (creator.coins || 0) + amount,
      };
      
      return await this.creatorRepository.update(id, updatedCreator);
    } catch (error) {
      console.error("Error adding creator coins:", error);
      throw new Error(`Failed to add creator coins: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async spendCreatorCoins(id: string, amount: number): Promise<Creator> {
    try {
      const creator = await this.getCreator(id);
      if (!creator) {
        throw new Error("Creator not found");
      }
      
      const currentCoins = creator.coins || 0;
      if (currentCoins < amount) {
        throw new Error(`Insufficient coins. Current: ${currentCoins}, Required: ${amount}`);
      }
      
      const updatedCreator = {
        ...creator,
        coins: currentCoins - amount,
      };
      
      return await this.creatorRepository.update(id, updatedCreator);
    } catch (error) {
      console.error("Error spending creator coins:", error);
      throw new Error(`Failed to spend creator coins: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Feature Unlock Rewards functionality (FR-GG5)
  async unlockCreatorFeature(id: string, featureId: string): Promise<Creator> {
    try {
      const creator = await this.getCreator(id);
      if (!creator) {
        throw new Error("Creator not found");
      }
      
      const unlockedFeatures = creator.unlockedFeatures || [];
      if (!unlockedFeatures.includes(featureId)) {
        unlockedFeatures.push(featureId);
      }
      
      const updatedCreator = {
        ...creator,
        unlockedFeatures,
      };
      
      return await this.creatorRepository.update(id, updatedCreator);
    } catch (error) {
      console.error("Error unlocking creator feature:", error);
      throw new Error(`Failed to unlock creator feature: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async lockCreatorFeature(id: string, featureId: string): Promise<Creator> {
    try {
      const creator = await this.getCreator(id);
      if (!creator) {
        throw new Error("Creator not found");
      }
      
      const unlockedFeatures = (creator.unlockedFeatures || []).filter(f => f !== featureId);
      
      const updatedCreator = {
        ...creator,
        unlockedFeatures,
      };
      
      return await this.creatorRepository.update(id, updatedCreator);
    } catch (error) {
      console.error("Error locking creator feature:", error);
      throw new Error(`Failed to lock creator feature: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Analytics settings functionality
  async updateAnalyticsSettings(id: string, settings: Partial<Creator['analyticsSettings']>): Promise<Creator> {
    try {
      const creator = await this.getCreator(id);
      if (!creator) {
        throw new Error("Creator not found");
      }
      
      const updatedCreator = {
        ...creator,
        analyticsSettings: {
          ...creator.analyticsSettings,
          ...settings,
        },
      };
      
      // Initialize analytics settings if they don't exist
      if (!updatedCreator.analyticsSettings) {
        updatedCreator.analyticsSettings = {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        };
      }
      
      return await this.creatorRepository.update(id, updatedCreator);
    } catch (error) {
      console.error("Error updating analytics settings:", error);
      throw new Error(`Failed to update analytics settings: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}