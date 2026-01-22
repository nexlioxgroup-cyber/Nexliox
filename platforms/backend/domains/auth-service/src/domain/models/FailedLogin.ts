export interface FailedLogin {
  id: string;
  identifier: string; // phone or email
  ipHash: string;
  userAgentHash: string;
  count: number;
  lastAttemptAt: Date;
  blockedUntil?: Date;
  createdAt: Date;
}
