import { Pool } from 'pg';
import { config } from '../config';
import { logger } from '../utils/logger';
import { UserSettings, PrivacySettings, PersonaSettings, DataControlSettings } from '../models';

export class SettingsRepository {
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

  async createUserSettings(settingsData: Omit<UserSettings, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserSettings> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO user_settings (id, user_id, language, timezone, date_format, time_format, theme, notifications_enabled, email_notifications, push_notifications, sound_enabled, vibration_enabled, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW(), NOW())
        ON CONFLICT (user_id) 
        DO UPDATE SET 
          language = $3,
          timezone = $4,
          date_format = $5,
          time_format = $6,
          theme = $7,
          notifications_enabled = $8,
          email_notifications = $9,
          push_notifications = $10,
          sound_enabled = $11,
          vibration_enabled = $12,
          updated_at = NOW()
        RETURNING id, user_id as "userId", language, timezone, date_format as "dateFormat", time_format as "timeFormat", theme, notifications_enabled as "notificationsEnabled", email_notifications as "emailNotifications", push_notifications as "pushNotifications", sound_enabled as "soundEnabled", vibration_enabled as "vibrationEnabled", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        require('uuid').v4(),
        settingsData.userId,
        settingsData.language,
        settingsData.timezone,
        settingsData.dateFormat,
        settingsData.timeFormat,
        settingsData.theme,
        settingsData.notificationsEnabled,
        settingsData.emailNotifications,
        settingsData.pushNotifications,
        settingsData.soundEnabled,
        settingsData.vibrationEnabled
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getUserSettings(userId: string): Promise<UserSettings | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", language, timezone, date_format as "dateFormat", time_format as "timeFormat", theme, notifications_enabled as "notificationsEnabled", email_notifications as "emailNotifications", push_notifications as "pushNotifications", sound_enabled as "soundEnabled", vibration_enabled as "vibrationEnabled", created_at as "createdAt", updated_at as "updatedAt"
        FROM user_settings
        WHERE user_id = $1
      `;
      const result = await client.query(query, [userId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async updateUserSettings(userId: string, updateData: Partial<UserSettings>): Promise<UserSettings | null> {
    const client = await this.pool.connect();
    try {
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 2;

      if (updateData.language !== undefined) {
        updateFields.push(`language = $${paramIndex}`);
        values.push(updateData.language);
        paramIndex++;
      }
      if (updateData.timezone !== undefined) {
        updateFields.push(`timezone = $${paramIndex}`);
        values.push(updateData.timezone);
        paramIndex++;
      }
      if (updateData.dateFormat !== undefined) {
        updateFields.push(`date_format = $${paramIndex}`);
        values.push(updateData.dateFormat);
        paramIndex++;
      }
      if (updateData.timeFormat !== undefined) {
        updateFields.push(`time_format = $${paramIndex}`);
        values.push(updateData.timeFormat);
        paramIndex++;
      }
      if (updateData.theme !== undefined) {
        updateFields.push(`theme = $${paramIndex}`);
        values.push(updateData.theme);
        paramIndex++;
      }
      if (updateData.notificationsEnabled !== undefined) {
        updateFields.push(`notifications_enabled = $${paramIndex}`);
        values.push(updateData.notificationsEnabled);
        paramIndex++;
      }
      if (updateData.emailNotifications !== undefined) {
        updateFields.push(`email_notifications = $${paramIndex}`);
        values.push(updateData.emailNotifications);
        paramIndex++;
      }
      if (updateData.pushNotifications !== undefined) {
        updateFields.push(`push_notifications = $${paramIndex}`);
        values.push(updateData.pushNotifications);
        paramIndex++;
      }
      if (updateData.soundEnabled !== undefined) {
        updateFields.push(`sound_enabled = $${paramIndex}`);
        values.push(updateData.soundEnabled);
        paramIndex++;
      }
      if (updateData.vibrationEnabled !== undefined) {
        updateFields.push(`vibration_enabled = $${paramIndex}`);
        values.push(updateData.vibrationEnabled);
        paramIndex++;
      }

      if (updateFields.length === 0) {
        // If no fields to update, just return the existing settings
        return await this.getUserSettings(userId);
      }

      updateFields.push(`updated_at = NOW()`);
      values.unshift(userId); // First value is the user ID for WHERE clause

      const query = `
        UPDATE user_settings
        SET ${updateFields.join(', ')}
        WHERE user_id = $1
        RETURNING id, user_id as "userId", language, timezone, date_format as "dateFormat", time_format as "timeFormat", theme, notifications_enabled as "notificationsEnabled", email_notifications as "emailNotifications", push_notifications as "pushNotifications", sound_enabled as "soundEnabled", vibration_enabled as "vibrationEnabled", created_at as "createdAt", updated_at as "updatedAt"
      `;

      const result = await client.query(query, values);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async createPrivacySettings(settingsData: Omit<PrivacySettings, 'id' | 'createdAt' | 'updatedAt'>): Promise<PrivacySettings> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO privacy_settings (id, user_id, profile_visibility, last_seen_visibility, profile_photo_visibility, contact_info_visibility, allow_profile_tagging, allow_comments, allow_messages, allow_follows, allow_data_download, allow_data_erase, invisible_profile_mode, zero_algorithm_mode, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW(), NOW())
        ON CONFLICT (user_id) 
        DO UPDATE SET 
          profile_visibility = $3,
          last_seen_visibility = $4,
          profile_photo_visibility = $5,
          contact_info_visibility = $6,
          allow_profile_tagging = $7,
          allow_comments = $8,
          allow_messages = $9,
          allow_follows = $10,
          allow_data_download = $11,
          allow_data_erase = $12,
          invisible_profile_mode = $13,
          zero_algorithm_mode = $14,
          updated_at = NOW()
        RETURNING id, user_id as "userId", profile_visibility as "profileVisibility", last_seen_visibility as "lastSeenVisibility", profile_photo_visibility as "profilePhotoVisibility", contact_info_visibility as "contactInfoVisibility", allow_profile_tagging as "allowProfileTagging", allow_comments as "allowComments", allow_messages as "allowMessages", allow_follows as "allowFollows", allow_data_download as "allowDataDownload", allow_data_erase as "allowDataErase", invisible_profile_mode as "invisibleProfileMode", zero_algorithm_mode as "zeroAlgorithmMode", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        require('uuid').v4(),
        settingsData.userId,
        settingsData.profileVisibility,
        settingsData.lastSeenVisibility,
        settingsData.profilePhotoVisibility,
        settingsData.contactInfoVisibility,
        settingsData.allowProfileTagging,
        settingsData.allowComments,
        settingsData.allowMessages,
        settingsData.allowFollows,
        settingsData.allowDataDownload,
        settingsData.allowDataErase,
        settingsData.invisibleProfileMode,
        settingsData.zeroAlgorithmMode
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getPrivacySettings(userId: string): Promise<PrivacySettings | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", profile_visibility as "profileVisibility", last_seen_visibility as "lastSeenVisibility", profile_photo_visibility as "profilePhotoVisibility", contact_info_visibility as "contactInfoVisibility", allow_profile_tagging as "allowProfileTagging", allow_comments as "allowComments", allow_messages as "allowMessages", allow_follows as "allowFollows", allow_data_download as "allowDataDownload", allow_data_erase as "allowDataErase", invisible_profile_mode as "invisibleProfileMode", zero_algorithm_mode as "zeroAlgorithmMode", created_at as "createdAt", updated_at as "updatedAt"
        FROM privacy_settings
        WHERE user_id = $1
      `;
      const result = await client.query(query, [userId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async updatePrivacySettings(userId: string, updateData: Partial<PrivacySettings>): Promise<PrivacySettings | null> {
    const client = await this.pool.connect();
    try {
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 2;

      if (updateData.profileVisibility !== undefined) {
        updateFields.push(`profile_visibility = $${paramIndex}`);
        values.push(updateData.profileVisibility);
        paramIndex++;
      }
      if (updateData.lastSeenVisibility !== undefined) {
        updateFields.push(`last_seen_visibility = $${paramIndex}`);
        values.push(updateData.lastSeenVisibility);
        paramIndex++;
      }
      if (updateData.profilePhotoVisibility !== undefined) {
        updateFields.push(`profile_photo_visibility = $${paramIndex}`);
        values.push(updateData.profilePhotoVisibility);
        paramIndex++;
      }
      if (updateData.contactInfoVisibility !== undefined) {
        updateFields.push(`contact_info_visibility = $${paramIndex}`);
        values.push(updateData.contactInfoVisibility);
        paramIndex++;
      }
      if (updateData.allowProfileTagging !== undefined) {
        updateFields.push(`allow_profile_tagging = $${paramIndex}`);
        values.push(updateData.allowProfileTagging);
        paramIndex++;
      }
      if (updateData.allowComments !== undefined) {
        updateFields.push(`allow_comments = $${paramIndex}`);
        values.push(updateData.allowComments);
        paramIndex++;
      }
      if (updateData.allowMessages !== undefined) {
        updateFields.push(`allow_messages = $${paramIndex}`);
        values.push(updateData.allowMessages);
        paramIndex++;
      }
      if (updateData.allowFollows !== undefined) {
        updateFields.push(`allow_follows = $${paramIndex}`);
        values.push(updateData.allowFollows);
        paramIndex++;
      }
      if (updateData.allowDataDownload !== undefined) {
        updateFields.push(`allow_data_download = $${paramIndex}`);
        values.push(updateData.allowDataDownload);
        paramIndex++;
      }
      if (updateData.allowDataErase !== undefined) {
        updateFields.push(`allow_data_erase = $${paramIndex}`);
        values.push(updateData.allowDataErase);
        paramIndex++;
      }
      if (updateData.invisibleProfileMode !== undefined) {
        updateFields.push(`invisible_profile_mode = $${paramIndex}`);
        values.push(updateData.invisibleProfileMode);
        paramIndex++;
      }
      if (updateData.zeroAlgorithmMode !== undefined) {
        updateFields.push(`zero_algorithm_mode = $${paramIndex}`);
        values.push(updateData.zeroAlgorithmMode);
        paramIndex++;
      }

      if (updateFields.length === 0) {
        // If no fields to update, just return the existing settings
        return await this.getPrivacySettings(userId);
      }

      updateFields.push(`updated_at = NOW()`);
      values.unshift(userId); // First value is the user ID for WHERE clause

      const query = `
        UPDATE privacy_settings
        SET ${updateFields.join(', ')}
        WHERE user_id = $1
        RETURNING id, user_id as "userId", profile_visibility as "profileVisibility", last_seen_visibility as "lastSeenVisibility", profile_photo_visibility as "profilePhotoVisibility", contact_info_visibility as "contactInfoVisibility", allow_profile_tagging as "allowProfileTagging", allow_comments as "allowComments", allow_messages as "allowMessages", allow_follows as "allowFollows", allow_data_download as "allowDataDownload", allow_data_erase as "allowDataErase", invisible_profile_mode as "invisibleProfileMode", zero_algorithm_mode as "zeroAlgorithmMode", created_at as "createdAt", updated_at as "updatedAt"
      `;

      const result = await client.query(query, values);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async createPersonaSettings(settingsData: Omit<PersonaSettings, 'id' | 'createdAt' | 'updatedAt'>): Promise<PersonaSettings> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO persona_settings (id, user_id, persona_id, name, visibility, allow_connections, allow_messages, allow_content_sharing, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
        ON CONFLICT (user_id, persona_id) 
        DO UPDATE SET 
          name = $4,
          visibility = $5,
          allow_connections = $6,
          allow_messages = $7,
          allow_content_sharing = $8,
          updated_at = NOW()
        RETURNING id, user_id as "userId", persona_id as "personaId", name, visibility, allow_connections as "allowConnections", allow_messages as "allowMessages", allow_content_sharing as "allowContentSharing", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        require('uuid').v4(),
        settingsData.userId,
        settingsData.personaId,
        settingsData.name,
        settingsData.visibility,
        settingsData.allowConnections,
        settingsData.allowMessages,
        settingsData.allowContentSharing
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getPersonaSettings(userId: string, personaId: string): Promise<PersonaSettings | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", persona_id as "personaId", name, visibility, allow_connections as "allowConnections", allow_messages as "allowMessages", allow_content_sharing as "allowContentSharing", created_at as "createdAt", updated_at as "updatedAt"
        FROM persona_settings
        WHERE user_id = $1 AND persona_id = $2
      `;
      const result = await client.query(query, [userId, personaId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async updatePersonaSettings(userId: string, personaId: string, updateData: Partial<PersonaSettings>): Promise<PersonaSettings | null> {
    const client = await this.pool.connect();
    try {
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 3;

      if (updateData.name !== undefined) {
        updateFields.push(`name = $${paramIndex}`);
        values.push(updateData.name);
        paramIndex++;
      }
      if (updateData.visibility !== undefined) {
        updateFields.push(`visibility = $${paramIndex}`);
        values.push(updateData.visibility);
        paramIndex++;
      }
      if (updateData.allowConnections !== undefined) {
        updateFields.push(`allow_connections = $${paramIndex}`);
        values.push(updateData.allowConnections);
        paramIndex++;
      }
      if (updateData.allowMessages !== undefined) {
        updateFields.push(`allow_messages = $${paramIndex}`);
        values.push(updateData.allowMessages);
        paramIndex++;
      }
      if (updateData.allowContentSharing !== undefined) {
        updateFields.push(`allow_content_sharing = $${paramIndex}`);
        values.push(updateData.allowContentSharing);
        paramIndex++;
      }

      if (updateFields.length === 0) {
        // If no fields to update, just return the existing settings
        return await this.getPersonaSettings(userId, personaId);
      }

      updateFields.push(`updated_at = NOW()`);
      values.unshift(userId, personaId); // First two values are the user ID and persona ID for WHERE clause

      const query = `
        UPDATE persona_settings
        SET ${updateFields.join(', ')}
        WHERE user_id = $1 AND persona_id = $2
        RETURNING id, user_id as "userId", persona_id as "personaId", name, visibility, allow_connections as "allowConnections", allow_messages as "allowMessages", allow_content_sharing as "allowContentSharing", created_at as "createdAt", updated_at as "updatedAt"
      `;

      const result = await client.query(query, values);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async createDataControlSettings(settingsData: Omit<DataControlSettings, 'id' | 'createdAt' | 'updatedAt'>): Promise<DataControlSettings> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO data_control_settings (id, user_id, data_retention_days, allow_personalized_ads, allow_data_sharing, allow_location_tracking, allow_activity_logging, data_download_enabled, data_erase_enabled, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
        ON CONFLICT (user_id) 
        DO UPDATE SET 
          data_retention_days = $3,
          allow_personalized_ads = $4,
          allow_data_sharing = $5,
          allow_location_tracking = $6,
          allow_activity_logging = $7,
          data_download_enabled = $8,
          data_erase_enabled = $9,
          updated_at = NOW()
        RETURNING id, user_id as "userId", data_retention_days as "dataRetentionDays", allow_personalized_ads as "allowPersonalizedAds", allow_data_sharing as "allowDataSharing", allow_location_tracking as "allowLocationTracking", allow_activity_logging as "allowActivityLogging", data_download_enabled as "dataDownloadEnabled", data_erase_enabled as "dataEraseEnabled", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        require('uuid').v4(),
        settingsData.userId,
        settingsData.dataRetentionDays,
        settingsData.allowPersonalizedAds,
        settingsData.allowDataSharing,
        settingsData.allowLocationTracking,
        settingsData.allowActivityLogging,
        settingsData.dataDownloadEnabled,
        settingsData.dataEraseEnabled
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getDataControlSettings(userId: string): Promise<DataControlSettings | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", data_retention_days as "dataRetentionDays", allow_personalized_ads as "allowPersonalizedAds", allow_data_sharing as "allowDataSharing", allow_location_tracking as "allowLocationTracking", allow_activity_logging as "allowActivityLogging", data_download_enabled as "dataDownloadEnabled", data_erase_enabled as "dataEraseEnabled", created_at as "createdAt", updated_at as "updatedAt"
        FROM data_control_settings
        WHERE user_id = $1
      `;
      const result = await client.query(query, [userId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async updateDataControlSettings(userId: string, updateData: Partial<DataControlSettings>): Promise<DataControlSettings | null> {
    const client = await this.pool.connect();
    try {
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 2;

      if (updateData.dataRetentionDays !== undefined) {
        updateFields.push(`data_retention_days = $${paramIndex}`);
        values.push(updateData.dataRetentionDays);
        paramIndex++;
      }
      if (updateData.allowPersonalizedAds !== undefined) {
        updateFields.push(`allow_personalized_ads = $${paramIndex}`);
        values.push(updateData.allowPersonalizedAds);
        paramIndex++;
      }
      if (updateData.allowDataSharing !== undefined) {
        updateFields.push(`allow_data_sharing = $${paramIndex}`);
        values.push(updateData.allowDataSharing);
        paramIndex++;
      }
      if (updateData.allowLocationTracking !== undefined) {
        updateFields.push(`allow_location_tracking = $${paramIndex}`);
        values.push(updateData.allowLocationTracking);
        paramIndex++;
      }
      if (updateData.allowActivityLogging !== undefined) {
        updateFields.push(`allow_activity_logging = $${paramIndex}`);
        values.push(updateData.allowActivityLogging);
        paramIndex++;
      }
      if (updateData.dataDownloadEnabled !== undefined) {
        updateFields.push(`data_download_enabled = $${paramIndex}`);
        values.push(updateData.dataDownloadEnabled);
        paramIndex++;
      }
      if (updateData.dataEraseEnabled !== undefined) {
        updateFields.push(`data_erase_enabled = $${paramIndex}`);
        values.push(updateData.dataEraseEnabled);
        paramIndex++;
      }

      if (updateFields.length === 0) {
        // If no fields to update, just return the existing settings
        return await this.getDataControlSettings(userId);
      }

      updateFields.push(`updated_at = NOW()`);
      values.unshift(userId); // First value is the user ID for WHERE clause

      const query = `
        UPDATE data_control_settings
        SET ${updateFields.join(', ')}
        WHERE user_id = $1
        RETURNING id, user_id as "userId", data_retention_days as "dataRetentionDays", allow_personalized_ads as "allowPersonalizedAds", allow_data_sharing as "allowDataSharing", allow_location_tracking as "allowLocationTracking", allow_activity_logging as "allowActivityLogging", data_download_enabled as "dataDownloadEnabled", data_erase_enabled as "dataEraseEnabled", created_at as "createdAt", updated_at as "updatedAt"
      `;

      const result = await client.query(query, values);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }
}