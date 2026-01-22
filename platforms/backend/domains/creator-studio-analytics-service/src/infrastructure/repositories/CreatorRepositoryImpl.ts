import { Creator, CreatorTier, KYCStatus } from "../../domain/models/Creator";
import { CreatorRepository } from "../../domain/repositories/CreatorRepository";
import DatabaseConnection from "../database/DatabaseConnection";
import { v4 as uuidv4 } from "uuid";

export class CreatorRepositoryImpl implements CreatorRepository {
  private db: DatabaseConnection;

  constructor() {
    this.db = DatabaseConnection.getInstance();
  }

  async findById(id: string): Promise<Creator | null> {
    // Check if database is connected
    if (!this.db.isConnectedToDatabase()) {
      console.warn("Database not connected, returning null for findById");
      return null;
    }
    
    try {
      const query = `
        SELECT id, user_id, tier, kyc_status, payout_ref, coins, unlocked_features, settings, analytics_settings, created_at, updated_at
        FROM creators
        WHERE id = $1
      `;

      const result = await this.db.query(query, [id]);

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return {
        id: row.id,
        userId: row.user_id,
        tier: row.tier as CreatorTier,
        kycStatus: row.kyc_status as KYCStatus,
        payoutRef: row.payout_ref,
        coins: row.coins || 0,
        unlockedFeatures: row.unlocked_features || [],
        settings: row.settings,
        analyticsSettings: row.analytics_settings || {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      };
    } catch (error) {
      console.error("Error in findById:", error);
      return null;
    }
  }

  async findByUserId(userId: string): Promise<Creator | null> {
    // Check if database is connected
    if (!this.db.isConnectedToDatabase()) {
      console.warn("Database not connected, returning null for findByUserId");
      return null;
    }
    
    try {
      const query = `
        SELECT id, user_id, tier, kyc_status, payout_ref, coins, unlocked_features, settings, analytics_settings, created_at, updated_at
        FROM creators
        WHERE user_id = $1
      `;

      const result = await this.db.query(query, [userId]);

      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return {
        id: row.id,
        userId: row.user_id,
        tier: row.tier as CreatorTier,
        kycStatus: row.kyc_status as KYCStatus,
        payoutRef: row.payout_ref,
        coins: row.coins || 0,
        unlockedFeatures: row.unlocked_features || [],
        settings: row.settings,
        analyticsSettings: row.analytics_settings || {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      };
    } catch (error) {
      console.error("Error in findByUserId:", error);
      return null;
    }
  }

  async create(
    creator: Omit<Creator, "id" | "createdAt" | "updatedAt">,
  ): Promise<Creator> {
    // Check if database is connected
    if (!this.db.isConnectedToDatabase()) {
      throw new Error("Database not connected, cannot create creator");
    }
    
    try {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO creators (id, user_id, tier, kyc_status, payout_ref, coins, unlocked_features, settings, analytics_settings, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING id, user_id, tier, kyc_status, payout_ref, coins, unlocked_features, settings, analytics_settings, created_at, updated_at
      `;

      const values = [
        id,
        creator.userId,
        creator.tier,
        creator.kycStatus,
        creator.payoutRef,
        creator.coins || 0,
        creator.unlockedFeatures || [],
        creator.settings,
        creator.analyticsSettings || {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        now,
        now,
      ];

      const result = await this.db.query(query, values);
      const row = result.rows[0];

      return {
        id: row.id,
        userId: row.user_id,
        tier: row.tier as CreatorTier,
        kycStatus: row.kyc_status as KYCStatus,
        payoutRef: row.payout_ref,
        coins: row.coins || 0,
        unlockedFeatures: row.unlocked_features || [],
        settings: row.settings,
        analyticsSettings: row.analytics_settings || {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      };
    } catch (error) {
      console.error("Error in create:", error);
      throw error;
    }
  }

  async update(id: string, updates: Partial<Creator>): Promise<Creator> {
    // Check if database is connected
    if (!this.db.isConnectedToDatabase()) {
      throw new Error("Database not connected, cannot update creator");
    }
    
    try {
      const now = new Date();
      const fields: string[] = [];
      const values: any[] = [];
      let paramCount = 1;

      // Build dynamic update query
      if (updates.tier !== undefined) {
        fields.push(`tier = $${paramCount}`);
        values.push(updates.tier);
        paramCount++;
      }

      if (updates.kycStatus !== undefined) {
        fields.push(`kyc_status = $${paramCount}`);
        values.push(updates.kycStatus);
        paramCount++;
      }

      if (updates.payoutRef !== undefined) {
        fields.push(`payout_ref = $${paramCount}`);
        values.push(updates.payoutRef);
        paramCount++;
      }

      if (updates.coins !== undefined) {
        fields.push(`coins = $${paramCount}`);
        values.push(updates.coins);
        paramCount++;
      }

      if (updates.unlockedFeatures !== undefined) {
        fields.push(`unlocked_features = $${paramCount}`);
        values.push(updates.unlockedFeatures);
        paramCount++;
      }

      if (updates.settings !== undefined) {
        fields.push(`settings = $${paramCount}`);
        values.push(updates.settings);
        paramCount++;
      }

      if (updates.analyticsSettings !== undefined) {
        fields.push(`analytics_settings = $${paramCount}`);
        values.push(updates.analyticsSettings);
        paramCount++;
      }

      fields.push(`updated_at = $${paramCount}`);
      values.push(now);
      values.push(id); // for WHERE clause

      const query = `
        UPDATE creators
        SET ${fields.join(", ")}
        WHERE id = $${paramCount}
        RETURNING id, user_id, tier, kyc_status, payout_ref, coins, unlocked_features, settings, analytics_settings, created_at, updated_at
      `;

      const result = await this.db.query(query, values);

      if (result.rows.length === 0) {
        throw new Error("Creator not found");
      }

      const row = result.rows[0];
      return {
        id: row.id,
        userId: row.user_id,
        tier: row.tier as CreatorTier,
        kycStatus: row.kyc_status as KYCStatus,
        payoutRef: row.payout_ref,
        coins: row.coins || 0,
        unlockedFeatures: row.unlocked_features || [],
        settings: row.settings,
        analyticsSettings: row.analytics_settings || {
          visionDeskEnabled: true,
          proLinkEnabled: true,
          pixoraEnabled: true,
          defaultViewRange: "7d",
        },
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      };
    } catch (error) {
      console.error("Error in update:", error);
      throw error;
    }
  }

  async updateTier(id: string, tier: CreatorTier): Promise<Creator> {
    return this.update(id, { tier });
  }

  async updateKYCStatus(id: string, status: KYCStatus): Promise<Creator> {
    return this.update(id, { kycStatus: status });
  }

  async delete(id: string): Promise<boolean> {
    // Check if database is connected
    if (!this.db.isConnectedToDatabase()) {
      throw new Error("Database not connected, cannot delete creator");
    }
    
    try {
      const query = "DELETE FROM creators WHERE id = $1";
      const result = await this.db.query(query, [id]);
      return (result.rowCount || 0) > 0;
    } catch (error) {
      console.error("Error in delete:", error);
      throw error;
    }
  }
}