export interface DeviceContact {
  id: string;
  userId: string;
  encryptedPayloadRef: string; // Reference to encrypted contacts in storage
  consentGiven: boolean;
  consentTimestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}
