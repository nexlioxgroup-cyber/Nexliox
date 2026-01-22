export enum PayoutStatus {
  PENDING = "pending",
  PROCESSING = "processing",
  COMPLETED = "completed",
  FAILED = "failed",
  CANCELLED = "cancelled",
}

export interface PayoutRequest {
  id: string;
  creatorId: string;
  amount: number;
  currency: string;
  status: PayoutStatus;
  scheduledAt: Date;
  processedAt?: Date;
  failureReason?: string;
  createdAt: Date;
  updatedAt: Date;
}
