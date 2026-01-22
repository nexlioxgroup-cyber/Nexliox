import { Pool, QueryResult } from 'pg';
import { PrivacyDashboard, PrivacySetting } from '../models';
import { config } from '../config';
import { logger } from '../utils/logger';

export class PrivacyRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.DATABASE_URL,
      ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });

    // Test the connection
    this.pool.on('connect', () => {
      logger.info('Connected to PostgreSQL database');
    });

    this.pool.on('error', (err) => {
      logger.error('Database connection error', err);
    });
  }

  async createPrivacyDashboard(dashboardData: Omit<PrivacyDashboard, 'id' | 'createdAt' | 'updatedAt'>): Promise<PrivacyDashboard> {
    const { userId, personaId, permissions, lastAccessTimestamps, activeDataIngestion } = dashboardData;
    
    const query = `
      INSERT INTO privacy_dashboards (user_id, persona_id, permissions, last_access_timestamps, active_data_ingestion, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
      RETURNING id, user_id, persona_id, permissions, last_access_timestamps, active_data_ingestion, created_at, updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [
        userId, personaId, JSON.stringify(permissions), JSON.stringify(lastAccessTimestamps), activeDataIngestion
      ]);
      
      const dashboard = result.rows[0];
      return {
        id: dashboard.id,
        userId: dashboard.user_id,
        personaId: dashboard.persona_id,
        permissions: dashboard.permissions,
        lastAccessTimestamps: dashboard.last_access_timestamps,
        activeDataIngestion: dashboard.active_data_ingestion,
        createdAt: dashboard.created_at,
        updatedAt: dashboard.updated_at,
      };
    } catch (error) {
      logger.error('Error creating privacy dashboard', { error, userId, personaId });
      throw error;
    }
  }

  async findPrivacyDashboardByUserIdAndPersonaId(userId: string, personaId: string): Promise<PrivacyDashboard | null> {
    const query = `
      SELECT id, user_id, persona_id, permissions, last_access_timestamps, active_data_ingestion, created_at, updated_at
      FROM privacy_dashboards
      WHERE user_id = $1 AND persona_id = $2
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [userId, personaId]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const dashboard = result.rows[0];
      return {
        id: dashboard.id,
        userId: dashboard.user_id,
        personaId: dashboard.persona_id,
        permissions: dashboard.permissions,
        lastAccessTimestamps: dashboard.last_access_timestamps,
        activeDataIngestion: dashboard.active_data_ingestion,
        createdAt: dashboard.created_at,
        updatedAt: dashboard.updated_at,
      };
    } catch (error) {
      logger.error('Error finding privacy dashboard by user and persona ID', { error, userId, personaId });
      throw error;
    }
  }

  async updatePrivacyDashboard(userId: string, personaId: string, updateData: Partial<PrivacyDashboard>): Promise<PrivacyDashboard | null> {
    const { permissions, lastAccessTimestamps, activeDataIngestion } = updateData;
    
    // Build dynamic query based on provided fields
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 3; // $1 is for userId, $2 is for personaId
    
    if (permissions !== undefined) {
      fields.push(`permissions = $${paramIndex}`);
      values.push(JSON.stringify(permissions));
      paramIndex++;
    }
    
    if (lastAccessTimestamps !== undefined) {
      fields.push(`last_access_timestamps = $${paramIndex}`);
      values.push(JSON.stringify(lastAccessTimestamps));
      paramIndex++;
    }
    
    if (activeDataIngestion !== undefined) {
      fields.push(`active_data_ingestion = $${paramIndex}`);
      values.push(activeDataIngestion);
      paramIndex++;
    }
    
    // Always update updated_at
    fields.push(`updated_at = NOW()`);
    
    if (fields.length === 1) { // Only updated_at was updated
      return await this.findPrivacyDashboardByUserIdAndPersonaId(userId, personaId);
    }
    
    const query = `
      UPDATE privacy_dashboards
      SET ${fields.join(', ')}
      WHERE user_id = $1 AND persona_id = $2
      RETURNING id, user_id, persona_id, permissions, last_access_timestamps, active_data_ingestion, created_at, updated_at
    `;
    
    try {
      values.unshift(userId, personaId); // Add userId and personaId as first parameters
      const result: QueryResult = await this.pool.query(query, values);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const dashboard = result.rows[0];
      return {
        id: dashboard.id,
        userId: dashboard.user_id,
        personaId: dashboard.persona_id,
        permissions: dashboard.permissions,
        lastAccessTimestamps: dashboard.last_access_timestamps,
        activeDataIngestion: dashboard.active_data_ingestion,
        createdAt: dashboard.created_at,
        updatedAt: dashboard.updated_at,
      };
    } catch (error) {
      logger.error('Error updating privacy dashboard', { error, userId, personaId });
      throw error;
    }
  }

  async updatePrivacySetting(userId: string, personaId: string, settingName: string, settingValue: any): Promise<boolean> {
    const query = `
      INSERT INTO privacy_settings (user_id, persona_id, setting_name, setting_value, created_at, updated_at)
      VALUES ($1, $2, $3, $4, NOW(), NOW())
      ON CONFLICT (user_id, persona_id, setting_name)
      DO UPDATE SET setting_value = $4, updated_at = NOW()
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [userId, personaId, settingName, settingValue]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      logger.error('Error updating privacy setting', { error, userId, personaId, settingName });
      throw error;
    }
  }

  async getPrivacySetting(userId: string, personaId: string, settingName: string): Promise<PrivacySetting | null> {
    const query = `
      SELECT id, user_id, persona_id, setting_name, setting_value, created_at, updated_at
      FROM privacy_settings
      WHERE user_id = $1 AND persona_id = $2 AND setting_name = $3
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [userId, personaId, settingName]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const setting = result.rows[0];
      return {
        id: setting.id,
        userId: setting.user_id,
        personaId: setting.persona_id,
        settingName: setting.setting_name,
        settingValue: setting.setting_value,
        createdAt: setting.created_at,
        updatedAt: setting.updated_at,
      };
    } catch (error) {
      logger.error('Error getting privacy setting', { error, userId, personaId, settingName });
      throw error;
    }
  }

  async getInvisibleProfileModeStatus(userId: string, personaId: string): Promise<boolean> {
    const setting = await this.getPrivacySetting(userId, personaId, 'invisible_profile_mode');
    return setting ? Boolean(setting.settingValue) : false;
  }

  async setInvisibleProfileMode(userId: string, personaId: string, enabled: boolean): Promise<boolean> {
    return await this.updatePrivacySetting(userId, personaId, 'invisible_profile_mode', enabled);
  }
}