export enum JobStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

export enum JobType {
  RENDER = 'render',
  OPTIMIZE = 'optimize',
  LICENSE_CHECK = 'license_check'
}

export interface AssetJob {
  id: string;
  jobType: JobType;
  status: JobStatus;
  workerId?: string;
  jobData?: Record<string, any>;
  result?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}