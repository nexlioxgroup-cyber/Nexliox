export interface TwoFactorAuth {
  id: string;
  userId: string;
  method: "totp" | "sms" | "email" | "authenticator" | "biometric" | "fido2";
  secret: string; // Encrypted secret
  backupCodes: string[]; // Encrypted backup codes
  isEnabled: boolean;
  lastUsedAt?: Date;

  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthenticatedDevice {
  id: string;
  userId: string;
  deviceId: string;
  deviceName: string;
  lastSeenAt: Date;
  isTrusted: boolean;

  // Metadata
  createdAt: Date;
  updatedAt: Date;
}
