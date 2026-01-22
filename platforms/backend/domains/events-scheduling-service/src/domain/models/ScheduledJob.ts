export enum JobStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export interface ScheduledJob {
  id: string;
  spec: Record<string, any>;
  idempotencyToken: string;
  status: JobStatus;
  result?: Record<string, any>;
  scheduledAt: Date;
  executedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}