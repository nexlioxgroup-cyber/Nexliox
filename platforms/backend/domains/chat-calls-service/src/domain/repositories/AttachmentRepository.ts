import {
  Attachment,
  AttachmentWithScanStatus,
  AttachmentScanStatus,
} from "../models/Attachment";

export interface AttachmentRepository {
  // Find attachments that need to be scanned
  findUnscannedAttachments(limit?: number): Promise<AttachmentWithScanStatus[]>;

  // Update attachment scan status
  updateScanStatus(id: string, status: AttachmentScanStatus): Promise<void>;

  // Find attachment by ID
  findById(id: string): Promise<AttachmentWithScanStatus | null>;

  // Find attachments by message ID
  findByMessageId(messageId: string): Promise<AttachmentWithScanStatus[]>;
}
