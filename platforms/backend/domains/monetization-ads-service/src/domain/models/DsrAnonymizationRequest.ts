export interface DsrAnonymizationRequest {
  id: string;
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  anonymizedFields?: any;
  createdAt: Date;
  updatedAt: Date;
}

export class DsrAnonymizationRequestEntity implements DsrAnonymizationRequest {
  id: string;
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  anonymizedFields?: any;
  createdAt: Date;
  updatedAt: Date;

  private constructor(
    id: string,
    userId: string,
    status: 'pending' | 'processing' | 'completed' | 'failed',
    createdAt: Date,
    updatedAt: Date,
    anonymizedFields?: any
  ) {
    this.id = id;
    this.userId = userId;
    this.status = status;
    this.anonymizedFields = anonymizedFields;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(userId: string): DsrAnonymizationRequestEntity {
    const id = `anonymization_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date();
    return new DsrAnonymizationRequestEntity(id, userId, 'pending', now, now);
  }

  updateStatus(status: 'pending' | 'processing' | 'completed' | 'failed'): void {
    this.status = status;
    this.updatedAt = new Date();
  }

  setAnonymizedFields(anonymizedFields: any): void {
    this.anonymizedFields = anonymizedFields;
    this.updatedAt = new Date();
  }
}