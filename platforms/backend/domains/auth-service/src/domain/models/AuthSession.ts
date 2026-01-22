export interface DeviceMetadata {
  userAgent: string;
  platform: string;
  browser: string;
  os: string;
  deviceType: string;
}

export interface AuthSession {
  id: string;
  userId: string;
  deviceId: string;
  deviceMetadata: DeviceMetadata;
  ipHash: string;
  userAgentHash: string;
  refreshTokenHash?: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}
