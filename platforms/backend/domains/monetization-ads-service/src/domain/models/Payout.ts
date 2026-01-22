export interface Payout {
  id: string;
  userId: string;
  amount: number;
  currency: string;  // Default 'INR'
  payoutMethod: string;  // 'bank_transfer', 'upi', 'paypal', etc.
  payoutMethodDetails?: Record<string, any>;  // Details for the payout method (account number, UPI ID, etc.)
  status: string;  // pending, processing, completed, failed, cancelled
  transactionId?: string;  // External transaction ID
  requestedAt: Date;
  processedAt?: Date;
  completedAt?: Date;
  failureReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum PayoutStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export enum PayoutMethod {
  BANK_TRANSFER = 'bank_transfer',
  UPI = 'upi',
  PAYPAL = 'paypal',
  PAYTM = 'paytm',
  PHONEPE = 'phonepe'
}