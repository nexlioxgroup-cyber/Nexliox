export interface ModelVersion {
  id: string;
  provider: string;
  modelName: string;
  version: string;
  driftScore: number;
  errorCount: number;
  totalCount: number;
  isEnabled: boolean;
  lastChecked: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class ModelVersionEntity implements ModelVersion {
  id: string;
  provider: string;
  modelName: string;
  version: string;
  driftScore: number;
  errorCount: number;
  totalCount: number;
  isEnabled: boolean;
  lastChecked: Date;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    provider: string,
    modelName: string,
    version: string,
    driftScore: number,
    errorCount: number,
    totalCount: number,
    isEnabled: boolean,
    lastChecked: Date,
    createdAt: Date,
    updatedAt: Date,
  ) {
    this.id = id;
    this.provider = provider;
    this.modelName = modelName;
    this.version = version;
    this.driftScore = driftScore;
    this.errorCount = errorCount;
    this.totalCount = totalCount;
    this.isEnabled = isEnabled;
    this.lastChecked = lastChecked;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    provider: string,
    modelName: string,
    version: string,
  ): ModelVersionEntity {
    const now = new Date();
    return new ModelVersionEntity(
      this.generateId(),
      provider,
      modelName,
      version,
      0,
      0,
      0,
      true,
      now,
      now,
      now,
    );
  }

  private static generateId(): string {
    return `mdl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  updateDriftScore(driftScore: number): void {
    this.driftScore = driftScore;
    this.lastChecked = new Date();
    this.updatedAt = new Date();
  }

  recordSuccess(): void {
    this.totalCount += 1;
    this.updatedAt = new Date();
  }

  recordError(): void {
    this.errorCount += 1;
    this.totalCount += 1;
    this.updatedAt = new Date();
  }

  getErrorRate(): number {
    if (this.totalCount === 0) return 0;
    return this.errorCount / this.totalCount;
  }

  disable(): void {
    this.isEnabled = false;
    this.updatedAt = new Date();
  }

  enable(): void {
    this.isEnabled = true;
    this.updatedAt = new Date();
  }
}
