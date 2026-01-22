import { Pool } from "pg";
import { DeviceContactRepository } from "../../domain/repositories/DeviceContactRepository";
import { DeviceContact } from "../../domain/models/DeviceContact";

export class DeviceContactRepositoryImpl implements DeviceContactRepository {
  constructor(private dbPool: Pool) {}

  async create(
    contact: Omit<DeviceContact, "id" | "createdAt" | "updatedAt">,
  ): Promise<DeviceContact> {
    const query = `
      INSERT INTO device_contacts (user_id, encrypted_payload_ref, consent_given, consent_timestamp)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [
      contact.userId,
      contact.encryptedPayloadRef,
      contact.consentGiven,
      contact.consentTimestamp,
    ];

    const result = await this.dbPool.query(query, values);
    return this.mapRowToDeviceContact(result.rows[0]);
  }

  async findById(id: string): Promise<DeviceContact | null> {
    const query = "SELECT * FROM device_contacts WHERE id = $1";
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0
      ? this.mapRowToDeviceContact(result.rows[0])
      : null;
  }

  async findByUserId(userId: string): Promise<DeviceContact[]> {
    const query =
      "SELECT * FROM device_contacts WHERE user_id = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map((row) => this.mapRowToDeviceContact(row));
  }

  async update(
    id: string,
    updates: Partial<DeviceContact>,
  ): Promise<DeviceContact> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.userId !== undefined) {
      fields.push(`user_id = $${index++}`);
      values.push(updates.userId);
    }

    if (updates.encryptedPayloadRef !== undefined) {
      fields.push(`encrypted_payload_ref = $${index++}`);
      values.push(updates.encryptedPayloadRef);
    }

    if (updates.consentGiven !== undefined) {
      fields.push(`consent_given = $${index++}`);
      values.push(updates.consentGiven);
    }

    if (updates.consentTimestamp !== undefined) {
      fields.push(`consent_timestamp = $${index++}`);
      values.push(updates.consentTimestamp);
    }

    // Always update the updated_at timestamp
    fields.push(`updated_at = CURRENT_TIMESTAMP`);

    values.push(id); // For the WHERE clause

    const query = `
      UPDATE device_contacts 
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    return this.mapRowToDeviceContact(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = "DELETE FROM device_contacts WHERE id = $1";
    await this.dbPool.query(query, [id]);
  }

  async deleteByUserId(userId: string): Promise<number> {
    const query = "DELETE FROM device_contacts WHERE user_id = $1 RETURNING id";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.length;
  }

  async findActive(): Promise<DeviceContact[]> {
    const query =
      "SELECT * FROM device_contacts WHERE consent_given = true ORDER BY created_at DESC";
    const result = await this.dbPool.query(query);
    return result.rows.map((row) => this.mapRowToDeviceContact(row));
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<DeviceContact[]> {
    const query = `
      SELECT * FROM device_contacts 
      WHERE created_at >= $1 AND created_at <= $2 
      ORDER BY created_at DESC
    `;
    const result = await this.dbPool.query(query, [startDate, endDate]);
    return result.rows.map((row) => this.mapRowToDeviceContact(row));
  }

  async deleteOlderThan(cutoffDate: Date): Promise<number> {
    const query =
      "DELETE FROM device_contacts WHERE created_at < $1 RETURNING id";
    const result = await this.dbPool.query(query, [cutoffDate]);
    return result.rows.length;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    const query =
      "UPDATE device_contacts SET encrypted_payload_ref = $1 WHERE created_at < $2 AND user_id IN (SELECT id FROM users WHERE status = $3) RETURNING id";
    const result = await this.dbPool.query(query, [
      "ANONYMIZED",
      cutoffDate,
      "deleted",
    ]);
    return result.rows.length;
  }

  async findDuplicates(): Promise<DeviceContact[]> {
    // Find device contacts with the same encrypted payload reference for the same user
    // This would identify duplicate uploads
    const query = `
      SELECT DISTINCT dc1.*
      FROM device_contacts dc1
      INNER JOIN device_contacts dc2 
        ON dc1.user_id = dc2.user_id 
        AND dc1.encrypted_payload_ref = dc2.encrypted_payload_ref
        AND dc1.id != dc2.id
      ORDER BY dc1.user_id, dc1.created_at DESC
    `;
    const result = await this.dbPool.query(query);
    return result.rows.map((row) => this.mapRowToDeviceContact(row));
  }

  async removeDuplicates(contactIds: string[]): Promise<number> {
    if (contactIds.length === 0) {
      return 0;
    }

    // Create placeholders for the IN clause
    const placeholders = contactIds
      .map((_, index) => `$${index + 1}`)
      .join(", ");
    const query = `DELETE FROM device_contacts WHERE id IN (${placeholders}) RETURNING id`;
    const result = await this.dbPool.query(query, contactIds);
    return result.rows.length;
  }

  private mapRowToDeviceContact(row: any): DeviceContact {
    return {
      id: row.id,
      userId: row.user_id,
      encryptedPayloadRef: row.encrypted_payload_ref,
      consentGiven: row.consent_given,
      consentTimestamp: row.consent_timestamp,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
