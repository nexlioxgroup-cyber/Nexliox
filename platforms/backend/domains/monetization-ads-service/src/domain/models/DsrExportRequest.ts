export interface DsrExportRequest {
  id: string;
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  filePath?: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class DsrExportRequestEntity implements DsrExportRequest {
  id: string;
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  filePath?: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;

  private constructor(
    id: string,
    userId: string,
    status: 'pending' | 'processing' | 'completed' | 'failed',
    expiresAt: Date,
    createdAt: Date,
    updatedAt: Date,
    filePath?: string
  ) {
    this.id = id;
    this.userId = userId;
    this.status = status;
    this.filePath = filePath;
    this.expiresAt = expiresAt;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(userId: string, expiresAt: Date): DsrExportRequestEntity {
    const id = `export_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date();
    return new DsrExportRequestEntity(id, userId, 'pending', expiresAt, now, now);
  }

  updateStatus(status: 'pending' | 'processing' | 'completed' | 'failed'): void {
    this.status = status;
    this.updatedAt = new Date();
  }

  setFilePath(filePath: string): void {
    this.filePath = filePath;
    this.updatedAt = new Date();
  }
}