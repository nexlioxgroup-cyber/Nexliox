export interface EphemeralBlob {
  id: string;
  storageRef: string;
  checksum: string;
  size: number;
  ttlSeconds: number;
  createdAt: Date;
  expiresAt: Date;
}
