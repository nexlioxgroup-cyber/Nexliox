export interface Draft {
  id: string;
  userId: string;
  spec: Record<string, any>;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
}

export interface Template {
  id: string;
  ownerId: string;
  public: boolean;
  usageCount: number;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface Asset {
  id: string;
  storageRef: string;
  metadata?: Record<string, any>;
  licenseInfo?: Record<string, any>;
  createdAt: Date;
}

export interface AssetJob {
  id: string;
  jobType: string;
  status: "pending" | "processing" | "completed" | "failed";
  workerId?: string;
  createdAt: Date;
  updatedAt: Date;
}
