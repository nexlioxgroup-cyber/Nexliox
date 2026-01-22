export interface Asset {
  id: string;
  storageRef: string;
  metadata?: Record<string, any>;
  licenseInfo?: Record<string, any>;
  createdAt: Date;
}