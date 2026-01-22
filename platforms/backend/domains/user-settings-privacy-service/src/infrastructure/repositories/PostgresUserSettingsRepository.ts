/**
 * PostgreSQL implementation of User Settings Repository
 */

import { Pool } from 'pg';
import { UserSettings, PrivacySettings, NotificationPreferences, AdPreferences, ConnectedAccount, ConsentTimestamps } from '../../domain/models/UserSettings';
import { UserSettingsRepository } from '../../domain/models/UserSettingsRepository';

export class PostgresUserSettingsRepository implements UserSettingsRepository {
  constructor(private readonly pool: Pool) {}

  async findByUserId(userId: string): Promise<UserSettings | null> {
    const query = `
      SELECT user_id, privacy, notifications, ad_prefs, feature_flags, 
             connected_accounts, consent_timestamps, created_at, updated_at
      FROM user_settings
      WHERE user_id = $1
    `;

    const result = await this.pool.query(query, [userId]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    
    return new UserSettings(
      row.user_id,
      row.privacy as PrivacySettings,
      row.notifications as NotificationPreferences,
      row.ad_prefs as AdPreferences,
      row.feature_flags as Record<string, any>,
      row.connected_accounts as Record<string, ConnectedAccount>,
      row.consent_timestamps as ConsentTimestamps,
      row.created_at,
      row.updated_at
    );
  }

  async create(settings: UserSettings): Promise<UserSettings> {
    const query = `
      INSERT INTO user_settings (
        user_id, privacy, notifications, ad_prefs, feature_flags,
        connected_accounts, consent_timestamps, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING user_id, privacy, notifications, ad_prefs, feature_flags,
                connected_accounts, consent_timestamps, created_at, updated_at
    `;

    const values = [
      settings.user_id,
      settings.privacy,
      settings.notifications,
      settings.ad_prefs,
      settings.feature_flags,
      settings.connected_accounts,
      settings.consent_timestamps,
      settings.created_at,
      settings.updated_at
    ];

    const result = await this.pool.query(query, values);
    const row = result.rows[0];
    
    return new UserSettings(
      row.user_id,
      row.privacy as PrivacySettings,
      row.notifications as NotificationPreferences,
      row.ad_prefs as AdPreferences,
      row.feature_flags as Record<string, any>,
      row.connected_accounts as Record<string, ConnectedAccount>,
      row.consent_timestamps as ConsentTimestamps,
      row.created_at,
      row.updated_at
    );
  }

  async update(settings: UserSettings): Promise<UserSettings> {
    const query = `
      UPDATE user_settings
      SET privacy = $2, notifications = $3, ad_prefs = $4, feature_flags = $5,
          connected_accounts = $6, consent_timestamps = $7, updated_at = $8
      WHERE user_id = $1
      RETURNING user_id, privacy, notifications, ad_prefs, feature_flags,
                connected_accounts, consent_timestamps, created_at, updated_at
    `;

    const values = [
      settings.user_id,
      settings.privacy,
      settings.notifications,
      settings.ad_prefs,
      settings.feature_flags,
      settings.connected_accounts,
      settings.consent_timestamps,
      settings.updated_at
    ];

    const result = await this.pool.query(query, values);
    const row = result.rows[0];
    
    return new UserSettings(
      row.user_id,
      row.privacy as PrivacySettings,
      row.notifications as NotificationPreferences,
      row.ad_prefs as AdPreferences,
      row.feature_flags as Record<string, any>,
      row.connected_accounts as Record<string, ConnectedAccount>,
      row.consent_timestamps as ConsentTimestamps,
      row.created_at,
      row.updated_at
    );
  }

  async delete(userId: string): Promise<void> {
    const query = 'DELETE FROM user_settings WHERE user_id = $1';
    await this.pool.query(query, [userId]);
  }
}