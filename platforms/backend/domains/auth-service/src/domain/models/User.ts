export enum UserRole {
  USER = "user",
  ADMIN = "admin",
  MODERATOR = "moderator",
}

export enum KYCStatus {
  NOT_SUBMITTED = "not_submitted",
  PENDING = "pending",
  VERIFIED = "verified",
  REJECTED = "rejected",
}

export enum AccountStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  SUSPENDED = "suspended",
  DELETED = "deleted",
}

export enum UserTier {
  BASIC = "basic",
  SILVER = "silver",
  GOLD = "gold",
}

export interface User {
  id: string;
  phone: string;
  email?: string;
  username?: string;
  passwordHash: string;
  verified: boolean;
  kycStatus: KYCStatus;
  role: UserRole;
  status: AccountStatus;
  tier: UserTier;
  maxPersonas: number; // Default 4 as per SRS FR-A2
  accountTTL?: Date; // For account auto-deletion as per SRS FR-A3
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}
