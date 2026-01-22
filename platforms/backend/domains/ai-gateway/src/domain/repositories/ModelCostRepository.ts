import { ModelCost } from "../models/ModelCost";

export interface ModelCostRepository {
  save(cost: ModelCost): Promise<void>;
  findByModelId(modelId: string): Promise<ModelCost | null>;
  findByProviderAndModel(provider: string, model: string): Promise<ModelCost[]>;
  findAll(): Promise<ModelCost[]>;
  deleteById(id: string): Promise<void>;
  updateCost(id: string, inputCost: number, outputCost: number): Promise<void>;
}
