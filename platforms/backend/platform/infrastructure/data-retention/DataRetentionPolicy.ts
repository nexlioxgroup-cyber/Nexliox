export interface DataRetentionPolicy {
  id: string;
  serviceName: string;
  dataType: string;
  retentionPeriod: number; // in days
  retentionType: 'delete' | 'anonymize' | 'archive';
  legalHold: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class DataRetentionPolicyEntity implements DataRetentionPolicy {
  id: string;
  serviceName: string;
  dataType: string;
  retentionPeriod: number;
  retentionType: 'delete' | 'anonymize' | 'archive';
  legalHold: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    serviceName: string,
    dataType: string,
    retentionPeriod: number,
    retentionType: 'delete' | 'anonymize' | 'archive',
    legalHold: boolean,
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.serviceName = serviceName;
    this.dataType = dataType;
    this.retentionPeriod = retentionPeriod;
    this.retentionType = retentionType;
    this.legalHold = legalHold;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    serviceName: string,
    dataType: string,
    retentionPeriod: number,
    retentionType: 'delete' | 'anonymize' | 'archive',
    legalHold: boolean = false
  ): DataRetentionPolicyEntity {
    const now = new Date();
    return new DataRetentionPolicyEntity(
      this.generateId(),
      serviceName,
      dataType,
      retentionPeriod,
      retentionType,
      legalHold,
      now,
      now
    );
  }

  updateRetentionPeriod(retentionPeriod: number): void {
    this.retentionPeriod = retentionPeriod;
    this.updatedAt = new Date();
  }

  updateRetentionType(retentionType: 'delete' | 'anonymize' | 'archive'): void {
    this.retentionType = retentionType;
    this.updatedAt = new Date();
  }

  setLegalHold(legalHold: boolean): void {
    this.legalHold = legalHold;
    this.updatedAt = new Date();
  }

  private static generateId(): string {
    return `drp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}