export interface RefreshToken {
  id: string;
  userId: string;
  tokenHash: string;
  rotatedFrom?: string;
  revokedAt?: Date;
  keyVersion?: string;
  expiresAt: Date;
  createdAt: Date;
}
