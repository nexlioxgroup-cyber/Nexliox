import { AlgorithmModel, ModelStatus } from '../models/AlgorithmModel';

export interface AlgorithmModelRepository {
  findById(id: string): Promise<AlgorithmModel | null>;
  findByName(name: string): Promise<AlgorithmModel[]>;
  findByStatus(status: ModelStatus): Promise<AlgorithmModel[]>;
  findActiveModels(): Promise<AlgorithmModel[]>;
  save(model: AlgorithmModel): Promise<AlgorithmModel>;
  update(model: AlgorithmModel): Promise<AlgorithmModel>;
  delete(id: string): Promise<void>;
}