import { ModelVersion } from "../models/ModelVersion";

export interface ModelVersionRepository {
  save(model: ModelVersion): Promise<void>;
  findById(id: string): Promise<ModelVersion | null>;
  findByNameAndVersion(
    name: string,
    version: string,
  ): Promise<ModelVersion | null>;
  findAll(): Promise<ModelVersion[]>;
  deleteById(id: string): Promise<void>;
  updateDriftScore(id: string, driftScore: number): Promise<void>;
  recordSuccess(id: string): Promise<void>;
  recordError(id: string): Promise<void>;
  updateEnabledStatus(id: string, isEnabled: boolean): Promise<void>;
}
