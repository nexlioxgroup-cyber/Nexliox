export enum ModelStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  TRAINING = 'TRAINING',
  DEPRECATED = 'DEPRECATED'
}

export interface AlgorithmModel {
  id: string;
  name: string;
  version: string;
  description: string;
  status: ModelStatus;
  accuracy: number;
  trainingDataSize: number;
  lastTrainedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class AlgorithmModelEntity implements AlgorithmModel {
  id: string;
  name: string;
  version: string;
  description: string;
  status: ModelStatus;
  accuracy: number;
  trainingDataSize: number;
  lastTrainedAt: Date;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    name: string,
    version: string,
    description: string,
    status: ModelStatus,
    accuracy: number,
    trainingDataSize: number,
    lastTrainedAt: Date,
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.name = name;
    this.version = version;
    this.description = description;
    this.status = status;
    this.accuracy = accuracy;
    this.trainingDataSize = trainingDataSize;
    this.lastTrainedAt = lastTrainedAt;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    name: string,
    version: string,
    description: string,
    accuracy: number,
    trainingDataSize: number
  ): AlgorithmModelEntity {
    return new AlgorithmModelEntity(
      crypto.randomUUID(),
      name,
      version,
      description,
      ModelStatus.TRAINING,
      accuracy,
      trainingDataSize,
      new Date(),
      new Date(),
      new Date()
    );
  }

  activate(): void {
    this.status = ModelStatus.ACTIVE;
    this.updatedAt = new Date();
  }

  deactivate(): void {
    this.status = ModelStatus.INACTIVE;
    this.updatedAt = new Date();
  }

  updateAccuracy(accuracy: number): void {
    this.accuracy = accuracy;
    this.updatedAt = new Date();
  }

  updateTrainingInfo(trainingDataSize: number, lastTrainedAt: Date): void {
    this.trainingDataSize = trainingDataSize;
    this.lastTrainedAt = lastTrainedAt;
    this.updatedAt = new Date();
  }
}