export enum MergeStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected",
  COMPLETED = "completed",
}

export interface AccountMerge {
  id: string;
  sourceUserId: string;
  targetUserId: string;
  riskScore: number;
  status: MergeStatus;
  createdAt: Date;
  updatedAt: Date;
}
