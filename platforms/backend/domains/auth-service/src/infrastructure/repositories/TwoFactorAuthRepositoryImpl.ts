import { Pool } from "pg";
import { TwoFactorAuthRepository } from "../../domain/repositories/TwoFactorAuthRepository";
import {
  TwoFactorAuth,
  AuthenticatedDevice,
} from "../../domain/models/TwoFactorAuth";

export class TwoFactorAuthRepositoryImpl implements TwoFactorAuthRepository {
  constructor(private dbPool: Pool) {}

  async createTwoFactorAuth(
    twoFactorAuth: Omit<TwoFactorAuth, "id" | "createdAt" | "updatedAt">,
  ): Promise<TwoFactorAuth> {
    const query = `
      INSERT INTO two_factor_auth (user_id, method, secret, backup_codes, is_enabled)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const values = [
      twoFactorAuth.userId,
      twoFactorAuth.method,
      twoFactorAuth.secret,
      JSON.stringify(twoFactorAuth.backupCodes),
      twoFactorAuth.isEnabled,
    ];

    const result = await this.dbPool.query(query, values);
    return this.mapRowToTwoFactorAuth(result.rows[0]);
  }

  async findById(id: string): Promise<TwoFactorAuth | null> {
    const query = "SELECT * FROM two_factor_auth WHERE id = $1";
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0
      ? this.mapRowToTwoFactorAuth(result.rows[0])
      : null;
  }

  async findByUserId(userId: string): Promise<TwoFactorAuth | null> {
    const query = "SELECT * FROM two_factor_auth WHERE user_id = $1";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.length > 0
      ? this.mapRowToTwoFactorAuth(result.rows[0])
      : null;
  }

  async findByMethod(
    userId: string,
    method: string,
  ): Promise<TwoFactorAuth | null> {
    const query =
      "SELECT * FROM two_factor_auth WHERE user_id = $1 AND method = $2";
    const result = await this.dbPool.query(query, [userId, method]);
    return result.rows.length > 0
      ? this.mapRowToTwoFactorAuth(result.rows[0])
      : null;
  }

  async updateTwoFactorAuth(
    id: string,
    updates: Partial<TwoFactorAuth>,
  ): Promise<TwoFactorAuth> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.method !== undefined) {
      fields.push(`method = $${index++}`);
      values.push(updates.method);
    }

    if (updates.secret !== undefined) {
      fields.push(`secret = $${index++}`);
      values.push(updates.secret);
    }

    if (updates.backupCodes !== undefined) {
      fields.push(`backup_codes = $${index++}`);
      values.push(JSON.stringify(updates.backupCodes));
    }

    if (updates.isEnabled !== undefined) {
      fields.push(`is_enabled = $${index++}`);
      values.push(updates.isEnabled);
    }

    if (updates.lastUsedAt !== undefined) {
      fields.push(`last_used_at = $${index++}`);
      values.push(updates.lastUsedAt);
    }

    // Always update the updated_at timestamp
    fields.push(`updated_at = CURRENT_TIMESTAMP`);

    values.push(id); // For the WHERE clause

    const query = `
      UPDATE two_factor_auth 
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    return this.mapRowToTwoFactorAuth(result.rows[0]);
  }

  async deleteTwoFactorAuth(id: string): Promise<void> {
    const query = "DELETE FROM two_factor_auth WHERE id = $1";
    await this.dbPool.query(query, [id]);
  }

  // Authenticated devices methods
  async createAuthenticatedDevice(
    device: Omit<AuthenticatedDevice, "id" | "createdAt" | "updatedAt">,
  ): Promise<AuthenticatedDevice> {
    const query = `
      INSERT INTO authenticated_devices (user_id, device_id, device_name, is_trusted)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [
      device.userId,
      device.deviceId,
      device.deviceName,
      device.isTrusted,
    ];

    const result = await this.dbPool.query(query, values);
    return this.mapRowToAuthenticatedDevice(result.rows[0]);
  }

  async findDeviceByUserIdAndDeviceId(
    userId: string,
    deviceId: string,
  ): Promise<AuthenticatedDevice | null> {
    const query =
      "SELECT * FROM authenticated_devices WHERE user_id = $1 AND device_id = $2";
    const result = await this.dbPool.query(query, [userId, deviceId]);
    return result.rows.length > 0
      ? this.mapRowToAuthenticatedDevice(result.rows[0])
      : null;
  }

  async findDevicesByUserId(userId: string): Promise<AuthenticatedDevice[]> {
    const query = "SELECT * FROM authenticated_devices WHERE user_id = $1";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map((row) => this.mapRowToAuthenticatedDevice(row));
  }

  async updateAuthenticatedDevice(
    id: string,
    updates: Partial<AuthenticatedDevice>,
  ): Promise<AuthenticatedDevice> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.deviceName !== undefined) {
      fields.push(`device_name = $${index++}`);
      values.push(updates.deviceName);
    }

    if (updates.isTrusted !== undefined) {
      fields.push(`is_trusted = $${index++}`);
      values.push(updates.isTrusted);
    }

    if (updates.lastSeenAt !== undefined) {
      fields.push(`last_seen_at = $${index++}`);
      values.push(updates.lastSeenAt);
    }

    // Always update the updated_at timestamp
    fields.push(`updated_at = CURRENT_TIMESTAMP`);

    values.push(id); // For the WHERE clause

    const query = `
      UPDATE authenticated_devices 
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    return this.mapRowToAuthenticatedDevice(result.rows[0]);
  }

  async deleteAuthenticatedDevice(id: string): Promise<void> {
    const query = "DELETE FROM authenticated_devices WHERE id = $1";
    await this.dbPool.query(query, [id]);
  }

  async deleteDevicesByUserId(userId: string): Promise<void> {
    const query = "DELETE FROM authenticated_devices WHERE user_id = $1";
    await this.dbPool.query(query, [userId]);
  }

  private mapRowToTwoFactorAuth(row: any): TwoFactorAuth {
    return {
      id: row.id,
      userId: row.user_id,
      method: row.method,
      secret: row.secret,
      backupCodes: row.backup_codes ? JSON.parse(row.backup_codes) : [],
      isEnabled: row.is_enabled,
      lastUsedAt: row.last_used_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async deleteForDeletedUsers(): Promise<number> {
    const query = `
      DELETE FROM two_factor_auth 
      WHERE user_id IN (SELECT id FROM users WHERE status = $1)
      RETURNING id
    `;
    const result = await this.dbPool.query(query, ["deleted"]);
    return result.rows.length;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    const query = `
      UPDATE two_factor_auth 
      SET secret = $1, backup_codes = $2 
      WHERE created_at < $3 AND user_id IN (SELECT id FROM users WHERE status = $4)
      RETURNING id
    `;
    const result = await this.dbPool.query(query, [
      "ANONYMIZED",
      "[]",
      cutoffDate,
      "deleted",
    ]);
    return result.rows.length;
  }

  private mapRowToAuthenticatedDevice(row: any): AuthenticatedDevice {
    return {
      id: row.id,
      userId: row.user_id,
      deviceId: row.device_id,
      deviceName: row.device_name,
      lastSeenAt: row.last_seen_at,
      isTrusted: row.is_trusted,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
