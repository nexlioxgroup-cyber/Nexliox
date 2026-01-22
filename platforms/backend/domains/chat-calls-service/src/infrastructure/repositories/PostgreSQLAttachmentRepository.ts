import { Pool } from "pg";
import { AttachmentRepository } from "../../domain/repositories/AttachmentRepository";
import {
  Attachment,
  AttachmentWithScanStatus,
  AttachmentScanStatus,
} from "../../domain/models/Attachment";

export class PostgreSQLAttachmentRepository implements AttachmentRepository {
  constructor(private dbPool: Pool) {}

  async findUnscannedAttachments(
    limit: number = 100,
  ): Promise<AttachmentWithScanStatus[]> {
    const query = `
      SELECT 
        ma.id,
        ma.message_id,
        ma.storage_ref,
        ma.checksum,
        ma.size,
        ma.created_at,
        COALESCE(ma_meta.scan_status, 'pending') as scan_status,
        ma_meta.scanned_at
      FROM message_attachments ma
      LEFT JOIN (
        SELECT 
          message_attachment_id,
          scan_status,
          scanned_at
        FROM message_attachment_metadata
      ) ma_meta ON ma.id = ma_meta.message_attachment_id
      WHERE ma_meta.scan_status IS NULL OR ma_meta.scan_status = 'pending'
      ORDER BY ma.created_at ASC
      LIMIT $1
    `;

    try {
      const result = await this.dbPool.query(query, [limit]);
      return result.rows.map((row) =>
        this.mapRowToAttachmentWithScanStatus(row),
      );
    } catch (error) {
      console.error("Error finding unscanned attachments:", error);
      throw error;
    }
  }

  async updateScanStatus(
    id: string,
    status: AttachmentScanStatus,
  ): Promise<void> {
    // First, ensure the metadata table exists
    const createMetadataTableQuery = `
      CREATE TABLE IF NOT EXISTS message_attachment_metadata (
        message_attachment_id UUID PRIMARY KEY REFERENCES message_attachments(id) ON DELETE CASCADE,
        scan_status VARCHAR(20) NOT NULL DEFAULT 'pending',
        scanned_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
      )
    `;

    // Create trigger function for updating updated_at
    const createTriggerFunctionQuery = `
      CREATE OR REPLACE FUNCTION update_message_attachment_metadata_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `;

    // Create trigger
    const createTriggerQuery = `
      DROP TRIGGER IF EXISTS update_message_attachment_metadata_updated_at ON message_attachment_metadata;
      CREATE TRIGGER update_message_attachment_metadata_updated_at
      BEFORE UPDATE ON message_attachment_metadata
      FOR EACH ROW
      EXECUTE FUNCTION update_message_attachment_metadata_updated_at();
    `;

    // Upsert the scan status
    const upsertQuery = `
      INSERT INTO message_attachment_metadata (message_attachment_id, scan_status, scanned_at)
      VALUES ($1, $2, NOW())
      ON CONFLICT (message_attachment_id)
      DO UPDATE SET scan_status = $2, scanned_at = NOW(), updated_at = NOW()
    `;

    try {
      await this.dbPool.query(createMetadataTableQuery);
      await this.dbPool.query(createTriggerFunctionQuery);
      await this.dbPool.query(createTriggerQuery);
      await this.dbPool.query(upsertQuery, [id, status]);
    } catch (error) {
      console.error("Error updating attachment scan status:", error);
      throw error;
    }
  }

  async findById(id: string): Promise<AttachmentWithScanStatus | null> {
    const query = `
      SELECT 
        ma.id,
        ma.message_id,
        ma.storage_ref,
        ma.checksum,
        ma.size,
        ma.created_at,
        COALESCE(ma_meta.scan_status, 'pending') as scan_status,
        ma_meta.scanned_at
      FROM message_attachments ma
      LEFT JOIN (
        SELECT 
          message_attachment_id,
          scan_status,
          scanned_at
        FROM message_attachment_metadata
      ) ma_meta ON ma.id = ma_meta.message_attachment_id
      WHERE ma.id = $1
    `;

    try {
      const result = await this.dbPool.query(query, [id]);
      if (result.rows.length === 0) {
        return null;
      }
      return this.mapRowToAttachmentWithScanStatus(result.rows[0]);
    } catch (error) {
      console.error("Error finding attachment by ID:", error);
      throw error;
    }
  }

  async findByMessageId(
    messageId: string,
  ): Promise<AttachmentWithScanStatus[]> {
    const query = `
      SELECT 
        ma.id,
        ma.message_id,
        ma.storage_ref,
        ma.checksum,
        ma.size,
        ma.created_at,
        COALESCE(ma_meta.scan_status, 'pending') as scan_status,
        ma_meta.scanned_at
      FROM message_attachments ma
      LEFT JOIN (
        SELECT 
          message_attachment_id,
          scan_status,
          scanned_at
        FROM message_attachment_metadata
      ) ma_meta ON ma.id = ma_meta.message_attachment_id
      WHERE ma.message_id = $1
      ORDER BY ma.created_at ASC
    `;

    try {
      const result = await this.dbPool.query(query, [messageId]);
      return result.rows.map((row) =>
        this.mapRowToAttachmentWithScanStatus(row),
      );
    } catch (error) {
      console.error("Error finding attachments by message ID:", error);
      throw error;
    }
  }

  private mapRowToAttachmentWithScanStatus(row: any): AttachmentWithScanStatus {
    return {
      id: row.id,
      messageId: row.message_id,
      storageRef: row.storage_ref,
      checksum: row.checksum,
      size: parseInt(row.size),
      createdAt: new Date(row.created_at),
      scanStatus: row.scan_status,
      scannedAt: row.scanned_at ? new Date(row.scanned_at) : undefined,
    };
  }
}
