export enum OTPStatus {
  PENDING = "pending",
  VERIFIED = "verified",
  EXPIRED = "expired",
  FAILED = "failed",
}

export interface OTPRequest {
  id: string;
  userId?: string;
  phone: string;
  codeHash: string;
  attempts: number;
  status: OTPStatus;
  expiresAt: Date;
  createdAt: Date;
}
