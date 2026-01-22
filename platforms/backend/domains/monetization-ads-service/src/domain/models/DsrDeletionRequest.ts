export interface DsrDeletionRequest {
  id: string;
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  deletedData?: any;
  createdAt: Date;
  updatedAt: Date;
}

export class DsrDeletionRequestEntity implements DsrDeletionRequest {
  id: string;
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  deletedData?: any;
  createdAt: Date;
  updatedAt: Date;

  private constructor(
    id: string,
    userId: string,
    status: 'pending' | 'processing' | 'completed' | 'failed',
    createdAt: Date,
    updatedAt: Date,
    deletedData?: any
  ) {
    this.id = id;
    this.userId = userId;
    this.status = status;
    this.deletedData = deletedData;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(userId: string): DsrDeletionRequestEntity {
    const id = `deletion_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date();
    return new DsrDeletionRequestEntity(id, userId, 'pending', now, now);
  }

  updateStatus(status: 'pending' | 'processing' | 'completed' | 'failed'): void {
    this.status = status;
    this.updatedAt = new Date();
  }

  setDeletedData(deletedData: any): void {
    this.deletedData = deletedData;
    this.updatedAt = new Date();
  }
}