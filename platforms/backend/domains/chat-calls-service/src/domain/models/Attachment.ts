export interface Attachment {
  id: string;
  messageId: string;
  storageRef: string;
  checksum?: string;
  size: number;
  createdAt: Date;
}

export enum AttachmentScanStatus {
  PENDING = "pending",
  CLEAN = "clean",
  INFECTED = "infected",
  PENDING_REVIEW = "pending_review",
}

export interface AttachmentWithScanStatus extends Attachment {
  scanStatus: AttachmentScanStatus;
  scannedAt?: Date;
}
