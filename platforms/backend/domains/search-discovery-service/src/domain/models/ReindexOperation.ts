export interface ReindexOperation {
  id: string;
  contentType: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'rolled_back';
  startTime: Date;
  endTime?: Date;
  progress: number; // 0-100
  totalItems: number;
  processedItems: number;
  failedItems: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  rollbackOperationId?: string; // Reference to rollback operation if one exists
}

export interface ReindexItem {
  id: string;
  reindexOperationId: string;
  contentId: string;
  status: 'pending' | 'processed' | 'failed';
  errorMessage?: string;
  processedAt?: Date;
  retries: number;
}

export interface RollbackOperation {
  id: string;
  originalReindexOperationId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  startTime: Date;
  endTime?: Date;
  progress: number; // 0-100
  totalItems: number;
  processedItems: number;
  failedItems: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}