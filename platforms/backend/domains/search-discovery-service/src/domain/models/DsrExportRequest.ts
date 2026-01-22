export interface DsrExportRequest {
  id: string;
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  filePath?: string;
  createdAt: Date;
  completedAt?: Date;
  expiresAt: Date;
}

export class DsrExportRequestEntity implements DsrExportRequest {
  id: string;
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  filePath?: string;
  createdAt: Date;
  completedAt?: Date;
  expiresAt: Date;

  constructor(
    id: string,
    userId: string,
    status: 'pending' | 'processing' | 'completed' | 'failed',
    filePath: string | undefined,
    createdAt: Date,
    completedAt: Date | undefined,
    expiresAt: Date
  ) {
    this.id = id;
    this.userId = userId;
    this.status = status;
    this.filePath = filePath;
    this.createdAt = createdAt;
    this.completedAt = completedAt;
    this.expiresAt = expiresAt;
  }

  static create(
    userId: string,
    expiresAt: Date
  ): DsrExportRequestEntity {
    const now = new Date();
    return new DsrExportRequestEntity(
      this.generateId(),
      userId,
      'pending',
      undefined,
      now,
      undefined,
      expiresAt
    );
  }

  private static generateId(): string {
    return `exp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  updateStatus(status: 'pending' | 'processing' | 'completed' | 'failed'): void {
    this.status = status;
    if (status === 'completed' || status === 'failed') {
      this.completedAt = new Date();
    }
  }

  setFilePath(filePath: string): void {
    this.filePath = filePath;
  }

  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }
}